
import json
import uuid

from decimal import Decimal, InvalidOperation

from django.utils import timezone
from django.http import JsonResponse
from django.db import transaction
from django.db.models import Sum
from django.contrib.auth.decorators import login_required
from django.views.decorators.http import require_GET, require_POST
from django.views.decorators.csrf import csrf_exempt

from .models import Donation, FundTransaction, SupportApplication
from .mpesa import initiate_stk_push


# =====================================================
# FUND OVERVIEW
# =====================================================

@login_required
@require_GET
def fund_overview(request):
    if not (
        request.user.is_superuser or
        (request.user.is_staff and request.user.role == "ADMIN")
    ):
        return JsonResponse(
            {"error": "You are not authorized to view fund finances."},
            status=403
        )

    total_contributions = (
        Donation.objects.filter(status="CONFIRMED")
        .aggregate(total=Sum("amount"))["total"] or Decimal("0.00")
    )

    total_disbursed = (
        FundTransaction.objects.filter(transaction_type="DISBURSEMENT")
        .aggregate(total=Sum("amount"))["total"] or Decimal("0.00")
    )

    available_balance = total_contributions - total_disbursed

    return JsonResponse({
        "total_contributions": total_contributions,
        "total_disbursed": total_disbursed,
        "available_balance": available_balance,
    })


# =====================================================
# STUDENT SUPPORT APPLICATION
# =====================================================

@login_required
@require_POST
def submit_support_application(request):

    try:
        data = json.loads(request.body)

        if request.user.role != "STUDENT":
            return JsonResponse(
                {"error": "Only students can submit support applications."},
                status=403
            )

        support_type = data.get("support_type")
        amount = data.get("amount_requested")
        reason = data.get("reason", "").strip()

        if support_type not in SupportApplication.SupportType.values:
            return JsonResponse(
                {"error": "Please select a valid support category."},
                status=400
            )

        try:
            amount = Decimal(str(amount))
        except (TypeError, ValueError, InvalidOperation):
            return JsonResponse(
                {"error": "Please enter a valid amount."},
                status=400
            )

        if (
            not amount.is_finite()
            or amount <= 0
            or amount > Decimal("100000")
        ):
            return JsonResponse(
                {"error": "The requested amount must be between KES 1 and KES 100,000."},
                status=400
            )

        if not reason or len(reason) < 20:
            return JsonResponse(
                {"error": "Please explain your request in at least 20 characters."},
                status=400
            )

        application = SupportApplication.objects.create(
            student=request.user,
            support_type=support_type,
            amount_requested=amount,
            reason=reason
        )

        return JsonResponse({
            "message": "Your support application has been submitted successfully.",
            "application_id": application.id,
            "status": application.status
        }, status=201)

    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "Invalid request data."},
            status=400
        )


# =====================================================
# STUDENT: VIEW OWN APPLICATIONS
# =====================================================

@login_required
@require_GET
def my_support_applications(request):

    if request.user.role != "STUDENT":
        return JsonResponse(
            {"error": "Only students can access their applications."},
            status=403
        )

    applications = SupportApplication.objects.filter(
        student=request.user
    ).order_by("-created_at")

    data = [
        {
            "id": application.id,
            "support_type": application.support_type,
            "amount_requested": float(application.amount_requested),
            "reason": application.reason,
            "status": application.status,
            "created_at": application.created_at.isoformat(),
        }
        for application in applications
    ]

    return JsonResponse({"applications": data})


# =====================================================
# ADMIN: VIEW ALL SUPPORT APPLICATIONS
# =====================================================

@login_required
@require_GET
def admin_support_applications(request):

    is_authorized = (
        request.user.is_superuser
        or (
            request.user.is_staff
            and request.user.role == "ADMIN"
        )
    )

    if not is_authorized:
        return JsonResponse(
            {"error": "You are not authorised to review applications."},
            status=403
        )

    applications = SupportApplication.objects.select_related(
        "student"
    ).order_by("-created_at")

    data = [
        {
            "id": application.id,
            "student": application.student.username,
            "support_type": application.support_type,
            "amount_requested": float(application.amount_requested),
            "reason": application.reason,
            "status": application.status,
            "created_at": application.created_at.isoformat(),
        }
        for application in applications
    ]

    return JsonResponse({"applications": data})


# =====================================================
# ADMIN: APPROVE OR REJECT APPLICATION
# =====================================================

@login_required
@require_POST
def review_support_application(request, application_id):

    is_authorized = (
        request.user.is_superuser
        or (
            request.user.is_staff
            and request.user.role == "ADMIN"
        )
    )

    if not is_authorized:
        return JsonResponse(
            {"error": "You are not authorised to review applications."},
            status=403
        )

    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "Invalid request data."},
            status=400
        )

    decision = data.get("decision")
    notes = data.get("administrator_notes", "").strip()

    if decision not in ["APPROVED", "REJECTED"]:
        return JsonResponse(
            {"error": "Choose APPROVED or REJECTED."},
            status=400
        )

    application = SupportApplication.objects.filter(
        id=application_id,
        status="PENDING"
    ).first()

    if not application:
        return JsonResponse(
            {"error": "Pending application not found."},
            status=404
        )

    application.status = decision
    application.administrator_notes = notes
    application.reviewed_at = timezone.now()

    application.save()

    return JsonResponse({
        "message": f"Application {decision.lower()} successfully.",
        "application_id": application.id,
        "status": application.status
    })


# =====================================================
# ADMIN: RECORD STUDENT SUPPORT DISBURSEMENT
# =====================================================

@login_required
@require_POST
def record_disbursement(request, application_id):

    is_authorized = (
        request.user.is_superuser
        or (
            request.user.is_staff
            and request.user.role == "ADMIN"
        )
    )

    if not is_authorized:
        return JsonResponse(
            {"error": "You are not authorised to record disbursements."},
            status=403
        )

    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "Invalid request data."},
            status=400
        )

    reference = data.get("reference", "").strip()

    if not reference:
        return JsonResponse(
            {"error": "A transaction reference is required."},
            status=400
        )

    try:
        with transaction.atomic():

            application = SupportApplication.objects.select_for_update().filter(
                id=application_id
            ).first()

            if not application:
                return JsonResponse(
                    {"error": "Application not found."},
                    status=404
                )

            if application.status != "APPROVED":
                return JsonResponse(
                    {"error": "Only approved applications can receive support."},
                    status=400
                )

            if FundTransaction.objects.filter(
                application=application
            ).exists():
                return JsonResponse(
                    {"error": "This application already has a disbursement record."},
                    status=400
                )

            total_donations = Donation.objects.filter(
                status="CONFIRMED"
            ).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

            total_disbursed = FundTransaction.objects.filter(
                transaction_type="DISBURSEMENT"
            ).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

            available_balance = total_donations - total_disbursed

            if available_balance < application.amount_requested:
                return JsonResponse(
                    {"error": "Insufficient funds available."},
                    status=400
                )

            disbursement = FundTransaction.objects.create(
                transaction_type="DISBURSEMENT",
                amount=application.amount_requested,
                reference=reference,
                description=f"Student support application #{application.id}",
                recorded_by=request.user,
                application=application
            )

            application.status = "DISBURSED"
            application.save(update_fields=["status"])

            return JsonResponse({
                "message": "Disbursement recorded successfully.",
                "application_id": application.id,
                "amount_disbursed": float(disbursement.amount),
                "reference": disbursement.reference,
                "status": application.status
            }, status=201)

    except Exception:
        return JsonResponse(
            {"error": "Unable to record the disbursement. Please check the transaction details."},
            status=400
        )


# =====================================================
# M-PESA: INITIATE STK PUSH
# STUDENTS, COUNSELLORS AND ADMINISTRATORS CAN DONATE
# =====================================================

@login_required
@require_POST
def initiate_donation(request):

    try:
        data = json.loads(request.body)

        phone_number = data.get("phone_number", "").strip()

        try:
            amount = Decimal(str(data.get("amount", "0")))
        except (TypeError, ValueError, InvalidOperation):
            return JsonResponse(
                {"error": "Enter a valid donation amount."},
                status=400
            )

        if not phone_number:
            return JsonResponse(
                {"error": "Phone number is required."},
                status=400
            )

        if (
            not amount.is_finite()
            or amount < 1
            or amount > Decimal("100000")
            or amount != amount.to_integral_value()
        ):
            return JsonResponse(
                {"error": "Enter a whole-number donation amount between KES 1 and KES 100,000."},
                status=400
            )

        # Normalize Kenyan phone numbers
        if phone_number.startswith("0"):
            phone_number = "254" + phone_number[1:]

        elif phone_number.startswith("+254"):
            phone_number = phone_number[1:]

        if (
            len(phone_number) != 12
            or not phone_number.startswith("254")
            or not phone_number.isdigit()
        ):
            return JsonResponse(
                {"error": "Enter a valid Kenyan phone number."},
                status=400
            )

        local_reference = f"SEMA-{uuid.uuid4().hex[:12].upper()}"

        donation = Donation.objects.create(
            donor_name=request.user.username,
            amount=amount,
            payment_reference=local_reference,
            payment_method="MPESA",
            phone_number=phone_number,
            status="PENDING"
        )

        response = initiate_stk_push(
            phone_number=phone_number,
            amount=amount,
            account_reference=local_reference
        )

        checkout_request_id = response.get("CheckoutRequestID")
        merchant_request_id = response.get("MerchantRequestID")

        if (
            response.get("ResponseCode") != "0"
            or not checkout_request_id
            or not merchant_request_id
        ):
            donation.status = "FAILED"
            donation.result_description = response.get(
                "ResponseDescription",
                "STK Push request was not accepted."
            )
            donation.save()

            return JsonResponse(
                {"error": donation.result_description},
                status=400
            )

        donation.checkout_request_id = checkout_request_id
        donation.merchant_request_id = merchant_request_id
        donation.save()

        return JsonResponse({
            "message": "Payment request sent. Check your phone for the M-Pesa prompt.",
            "donation_id": donation.id,
            "status": donation.status
        })

    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "Invalid request data."},
            status=400
        )

    except (ValueError, TypeError, InvalidOperation):
        return JsonResponse(
            {"error": "Invalid donation details."},
            status=400
        )

    except Exception:
        return JsonResponse(
            {"error": "Unable to initiate payment. Please try again."},
            status=500
        )


# =====================================================
# M-PESA: RECEIVE PAYMENT CALLBACK
# =====================================================

@csrf_exempt
@require_POST
def mpesa_callback(request):

    try:
        callback_data = json.loads(request.body)

        stk_callback = callback_data.get(
            "Body", {}
        ).get("stkCallback", {})

        checkout_request_id = stk_callback.get("CheckoutRequestID")
        result_code = stk_callback.get("ResultCode")
        result_description = stk_callback.get("ResultDesc", "")

        if not checkout_request_id:
            return JsonResponse({
                "ResultCode": 0,
                "ResultDesc": "Accepted"
            })

        with transaction.atomic():

            donation = Donation.objects.select_for_update().filter(
                checkout_request_id=checkout_request_id
            ).first()

            if donation is None:
                return JsonResponse({
                    "ResultCode": 0,
                    "ResultDesc": "Accepted"
                })

            # Prevent duplicate callback processing
            if donation.callback_received_at:
                return JsonResponse({
                    "ResultCode": 0,
                    "ResultDesc": "Already processed"
                })

            donation.result_code = result_code
            donation.result_description = result_description
            donation.callback_received_at = timezone.now()

            if result_code == 0:

                metadata = stk_callback.get(
                    "CallbackMetadata", {}
                ).get("Item", [])

                payment_details = {
                    item.get("Name"): item.get("Value")
                    for item in metadata
                    if item.get("Name")
                }

                received_amount = payment_details.get("Amount")
                received_phone = payment_details.get("PhoneNumber")

                # Verify payment amount and phone number
                if (
                    received_amount is not None
                    and Decimal(str(received_amount)) == donation.amount
                    and received_phone is not None
                    and str(received_phone) == donation.phone_number
                ):

                    donation.status = "CONFIRMED"

                    donation.mpesa_receipt_number = str(
                        payment_details.get("MpesaReceiptNumber", "")
                    )

                else:
                    donation.status = "FAILED"
                    donation.result_description = (
                        "Payment verification failed: "
                        "amount or phone number did not match."
                    )

            else:
                donation.status = "FAILED"

            donation.save()

        return JsonResponse({
            "ResultCode": 0,
            "ResultDesc": "Accepted"
        })

    except Exception:
        return JsonResponse({
            "ResultCode": 0,
            "ResultDesc": "Accepted"
        })


# =====================================================
# DONATION HISTORY
# EACH LOGGED-IN USER CAN VIEW THEIR OWN DONATIONS
# =====================================================

@login_required
@require_GET
def my_donations(request):

    donations = Donation.objects.filter(
        donor_name=request.user.username,
        payment_method="MPESA"
    ).order_by("-created_at")

    donation_list = []

    for donation in donations:

        donation_list.append({
            "id": donation.id,
            "amount": str(donation.amount),
            "payment_reference": donation.payment_reference,
            "mpesa_receipt_number": donation.mpesa_receipt_number,
            "status": donation.status,
            "payment_method": donation.payment_method,
            "created_at": donation.created_at.isoformat(),
        })

    return JsonResponse({
        "donations": donation_list,
        "total_donations": len(donation_list)
    })
