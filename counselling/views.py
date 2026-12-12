import json
from functools import wraps

from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.views.decorators.http import require_http_methods, require_POST
from django.views.decorators.csrf import csrf_protect
from django.contrib.auth.decorators import login_required
from django.db import transaction
from django.utils import timezone
from django.utils.dateparse import parse_date, parse_time

from .models import CounsellingNotification, CounsellingRequest


# ==========================================
# STUDENT LOGIN PROTECTION
# ==========================================

def login_required_json(view_func):
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        if not request.user.is_authenticated:
            return JsonResponse(
                {"error": "Please log in to continue."},
                status=401
            )
        return view_func(request, *args, **kwargs)

    return wrapper


def get_request_data(request):
    if request.content_type == 'application/json':
        try:
            data = json.loads(request.body)
            return data if isinstance(data, dict) else {}
        except (json.JSONDecodeError, UnicodeDecodeError):
            return {}
    return request.POST


def create_notification(case, notification_type, title, message):
    return CounsellingNotification.objects.create(
        recipient=case.student,
        case=case,
        notification_type=notification_type,
        title=title,
        message=message,
    )


def serialise_notification(item):
    return {
        "id": item.id,
        "case_reference": str(item.case.case_reference),
        "notification_type": item.notification_type,
        "title": item.title,
        "message": item.message,
        "is_read": item.is_read,
        "created_at": item.created_at.isoformat(),
    }


def serialise_case(item):
    return {
        "case_reference": str(item.case_reference),
        "category": item.category,
        "description": item.description,
        "status": item.status,
        "student_username": item.student.username,
        "rejection_reason": item.rejection_reason,
        "reviewed_at": item.reviewed_at.isoformat() if item.reviewed_at else None,
        "created_at": item.created_at.isoformat(),
        "updated_at": item.updated_at.isoformat(),
        "appointment_date": str(item.appointment_date) if item.appointment_date else None,
        "appointment_time": item.appointment_time.strftime('%H:%M') if item.appointment_time else None,
    }


# ==========================================
# STUDENT COUNSELLING REQUESTS
# ==========================================

@csrf_protect
@login_required_json
@require_http_methods(["GET", "POST"])
def counselling_requests(request):
    # CREATE COUNSELLING REQUEST
    if request.method == "POST":

        try:
            data = json.loads(request.body)

            if not isinstance(data, dict):
                return JsonResponse(
                    {"error": "Invalid data format."},
                    status=400
                )

            category = data.get("category")
            description = data.get("description")

            if category not in CounsellingRequest.Category.values:
                return JsonResponse(
                    {"error": "Invalid counselling category."},
                    status=400
                )

            if not isinstance(description, str) or not description.strip():
                return JsonResponse(
                    {"error": "Please describe the support you need."},
                    status=400
                )

            counselling_request = CounsellingRequest.objects.create(
                student=request.user,
                category=category,
                description=description.strip()
            )

            return JsonResponse({
                "message": "Counselling request submitted successfully.",
                "case_reference": str(counselling_request.case_reference),
                "category": counselling_request.category,
                "status": counselling_request.status,
                "created_at": counselling_request.created_at.isoformat()
            }, status=201)

        except (json.JSONDecodeError, UnicodeDecodeError):
            return JsonResponse(
                {"error": "Invalid JSON data."},
                status=400
            )

    # READ PERSONAL COUNSELLING REQUESTS
    requests = CounsellingRequest.objects.filter(
        student=request.user
    )

    data = [
        {
            "case_reference": str(item.case_reference),
            "category": item.category,
            "status": item.status,

            "appointment_date": (
                str(item.appointment_date)
                if item.appointment_date else None
            ),

            "appointment_time": (
                item.appointment_time.strftime('%H:%M')
                if item.appointment_time else None
            ),
            "created_at": item.created_at.isoformat()
        }
        for item in requests
    ]

    return JsonResponse({"requests": data})


@login_required_json
@require_http_methods(["GET"])
def student_notifications(request):
    notifications = CounsellingNotification.objects.filter(recipient=request.user)
    unread_count = notifications.filter(is_read=False).count()

    return JsonResponse({
        "notifications": [serialise_notification(item) for item in notifications[:50]],
        "unread_count": unread_count,
    })


@login_required_json
@require_http_methods(["POST"])
def mark_notification_read(request, notification_id):
    notification = get_object_or_404(
        CounsellingNotification,
        id=notification_id,
        recipient=request.user,
    )

    notification.is_read = True
    notification.save(update_fields=['is_read'])

    return JsonResponse({"notification": serialise_notification(notification)})


@login_required_json
@require_http_methods(["POST"])
def mark_all_notifications_read(request):
    CounsellingNotification.objects.filter(
        recipient=request.user,
        is_read=False,
    ).update(is_read=True)

    return JsonResponse({"unread_count": 0})


# ==========================================
# STUDENT VIEW INDIVIDUAL COUNSELLING REQUEST
# ==========================================

@csrf_protect
@login_required_json
@require_http_methods(["GET"])
def counselling_request_detail(request, case_reference):
    item = get_object_or_404(
        CounsellingRequest,
        case_reference=case_reference,
        student=request.user
    )

    return JsonResponse({
        "case_reference": str(item.case_reference),
        "category": item.category,
        "description": item.description,
        "status": item.status,

        "appointment_date": (
            str(item.appointment_date)
            if item.appointment_date else None
        ),

        "appointment_time": (
            item.appointment_time.strftime('%H:%M')
            if item.appointment_time else None
        ),

        "created_at": item.created_at.isoformat(),
        "updated_at": item.updated_at.isoformat()
    })


# ==========================================
# COUNSELLOR CASE ACTIONS
# ==========================================

@login_required_json
@require_http_methods(["GET"])
def pending_cases(request):
    if request.user.role != 'COUNSELLOR':
        return JsonResponse({"error": "Access denied. Counsellor access only."}, status=403)

    cases = CounsellingRequest.objects.filter(
        status=CounsellingRequest.Status.PENDING,
        counsellor__isnull=True,
    ).order_by('-created_at')

    return JsonResponse({
        "cases": [serialise_case(item) for item in cases],
        "total_pending_cases": cases.count(),
    })


@login_required
@require_POST
def approve_case(request, case_reference):
    if request.user.role != 'COUNSELLOR':
        return JsonResponse({"error": "Access denied. Counsellor access only."}, status=403)

    with transaction.atomic():
        case = get_object_or_404(
            CounsellingRequest.objects.select_for_update(),
            case_reference=case_reference,
        )

        if case.status != CounsellingRequest.Status.PENDING or case.counsellor_id:
            return JsonResponse({
                "error": "Only pending unassigned cases can be approved."
            }, status=409)

        case.counsellor = request.user
        case.status = CounsellingRequest.Status.APPROVED
        case.rejection_reason = ''
        case.reviewed_by = request.user
        case.reviewed_at = timezone.now()
        case.save()

        create_notification(
            case,
            CounsellingNotification.Type.APPROVED,
            'Counselling request approved',
            'Your counselling request has been approved. Your counsellor will arrange the next step.',
        )

    return JsonResponse({
        "message": "Counselling case approved.",
        "case": serialise_case(case),
    })


@login_required
@require_POST
def reject_case(request, case_reference):
    if request.user.role != 'COUNSELLOR':
        return JsonResponse({"error": "Access denied. Counsellor access only."}, status=403)

    data = get_request_data(request)
    reason = str(data.get('reason', '')).strip()

    if not reason:
        return JsonResponse({"error": "A rejection reason is required."}, status=400)

    with transaction.atomic():
        case = get_object_or_404(
            CounsellingRequest.objects.select_for_update(),
            case_reference=case_reference,
        )

        if case.status != CounsellingRequest.Status.PENDING or case.counsellor_id:
            return JsonResponse({
                "error": "Only pending unassigned cases can be rejected."
            }, status=409)

        case.status = CounsellingRequest.Status.REJECTED
        case.counsellor = None
        case.rejection_reason = reason
        case.reviewed_by = request.user
        case.reviewed_at = timezone.now()
        case.save()

        create_notification(
            case,
            CounsellingNotification.Type.REJECTED,
            'Counselling request rejected',
            'Your counselling request was rejected. Please submit a new request if you need support.',
        )

    return JsonResponse({
        "message": "Counselling case rejected.",
        "case": serialise_case(case),
    })


@login_required
@require_http_methods(["PATCH", "POST"])
def edit_case(request, case_reference):
    if request.user.role != 'COUNSELLOR':
        return JsonResponse({"error": "Access denied. Counsellor access only."}, status=403)

    data = get_request_data(request)
    category = str(data.get('category', '')).strip().upper()
    description = str(data.get('description', '')).strip()

    if category and category not in CounsellingRequest.Category.values:
        return JsonResponse({"error": "Invalid counselling category."}, status=400)

    if 'description' in data and not description:
        return JsonResponse({"error": "Case description is required."}, status=400)

    with transaction.atomic():
        case = get_object_or_404(
            CounsellingRequest.objects.select_for_update(),
            case_reference=case_reference,
            counsellor=request.user,
        )

        if case.status in (
            CounsellingRequest.Status.REJECTED,
            CounsellingRequest.Status.COMPLETED,
            CounsellingRequest.Status.CANCELLED,
        ):
            return JsonResponse({"error": "Terminal cases cannot be edited."}, status=409)

        if category:
            case.category = category
        if description:
            case.description = description
        case.save()

    return JsonResponse({
        "message": "Counselling case updated.",
        "case": serialise_case(case),
    })


@login_required
@require_POST
def complete_case(request, case_reference):
    if request.user.role != 'COUNSELLOR':
        return JsonResponse({"error": "Access denied. Counsellor access only."}, status=403)

    with transaction.atomic():
        case = get_object_or_404(
            CounsellingRequest.objects.select_for_update(),
            case_reference=case_reference,
            counsellor=request.user,
        )

        if case.status not in (
        CounsellingRequest.Status.ASSIGNED,
        CounsellingRequest.Status.APPROVED,
        CounsellingRequest.Status.SCHEDULED,
        ):
            return JsonResponse({
                "error": "Only assigned, approved, or scheduled cases can be completed."
            }, status=409)

        case.status = CounsellingRequest.Status.COMPLETED
        case.save()

        create_notification(
            case,
            CounsellingNotification.Type.COMPLETED,
            'Counselling case completed',
            'Your counselling case has been completed.',
        )

    return JsonResponse({
        "message": "Counselling case completed.",
        "case": serialise_case(case),
    })


@login_required
@require_http_methods(["DELETE", "POST"])
def delete_case(request, case_reference):
    if request.user.role != 'COUNSELLOR':
        return JsonResponse({"error": "Access denied. Counsellor access only."}, status=403)

    with transaction.atomic():
        case = get_object_or_404(
            CounsellingRequest.objects.select_for_update(),
            case_reference=case_reference,
            counsellor=request.user,
        )

        if case.status in (
            CounsellingRequest.Status.REJECTED,
            CounsellingRequest.Status.COMPLETED,
            CounsellingRequest.Status.CANCELLED,
        ):
            return JsonResponse({
                "error": "Terminal cases cannot be deleted."
            }, status=409)

        case.delete()

    return JsonResponse({
        "message": "Counselling case deleted.",
        "case_reference": str(case_reference),
    })


# ==========================================
# COUNSELLOR DASHBOARD
# ==========================================

@login_required_json
def counsellor_dashboard(request):
    if request.user.role != 'COUNSELLOR':
        return JsonResponse(
            {"error": "Access denied. Counsellor access only."},
            status=403
        )

    assigned_cases = CounsellingRequest.objects.filter(
        counsellor=request.user
    ).order_by('-created_at')

    data = [
        {
            "case_reference": str(item.case_reference),
            "category": item.category,
            "description": item.description,
            "status": item.status,
            "created_at": item.created_at.isoformat(),

            "appointment_date": (
                str(item.appointment_date)
                if item.appointment_date else None
            ),

            "appointment_time": (
                item.appointment_time.strftime('%H:%M')
                if item.appointment_time else None
            )
        }
        for item in assigned_cases
    ]

    return JsonResponse({
        "message": "Counsellor dashboard loaded successfully.",
        "total_assigned_cases": len(data),
        "cases": data
    })


# ==========================================
# COUNSELLOR UPDATE CASE STATUS
# ==========================================

@login_required
@require_POST
def update_case_status(request, case_reference):
    if request.user.role != 'COUNSELLOR':
        return JsonResponse({
            "error": "Access denied. Counsellor access only."
        }, status=403)

    new_status = request.POST.get('status')
    allowed_statuses = {
        CounsellingRequest.Status.SCHEDULED: (
            CounsellingRequest.Status.ASSIGNED,
            CounsellingRequest.Status.APPROVED,
            CounsellingRequest.Status.SCHEDULED,
        ),
        CounsellingRequest.Status.COMPLETED: (
            CounsellingRequest.Status.ASSIGNED,
            CounsellingRequest.Status.APPROVED,
            CounsellingRequest.Status.SCHEDULED,
        ),
        CounsellingRequest.Status.CANCELLED: (
            CounsellingRequest.Status.ASSIGNED,
            CounsellingRequest.Status.APPROVED,
            CounsellingRequest.Status.SCHEDULED,
        ),
    }

    with transaction.atomic():
        try:
            case = CounsellingRequest.objects.select_for_update().get(
                case_reference=case_reference,
                counsellor=request.user,
            )
        except CounsellingRequest.DoesNotExist:
            return JsonResponse({
                "error": "Case not found or not assigned to you."
            }, status=404)

        if new_status not in allowed_statuses or case.status not in allowed_statuses[new_status]:
            return JsonResponse({"error": "Invalid status."}, status=409)

        case.status = new_status
        case.save()

        if new_status == CounsellingRequest.Status.SCHEDULED:
            create_notification(
                case,
                CounsellingNotification.Type.SCHEDULED,
                'Appointment scheduled',
                'Your counselling appointment has been scheduled.',
            )
        elif new_status == CounsellingRequest.Status.COMPLETED:
            create_notification(
                case,
                CounsellingNotification.Type.COMPLETED,
                'Counselling case completed',
                'Your counselling case has been completed.',
            )
        elif new_status == CounsellingRequest.Status.CANCELLED:
            create_notification(
                case,
                CounsellingNotification.Type.CANCELLED,
                'Counselling appointment cancelled',
                'Your counselling appointment has been cancelled.',
            )

    return JsonResponse({
        "message": "Case status updated successfully.",
        "case_reference": str(case.case_reference),
        "new_status": case.status
    }, status=200)


# ==========================================
# COUNSELLOR SCHEDULE APPOINTMENT
# ==========================================

@login_required
@require_POST
def schedule_appointment(request, case_reference):
    if request.user.role != 'COUNSELLOR':
        return JsonResponse({
            "error": "Access denied. Counsellor access only."
        }, status=403)

    appointment_date = parse_date(request.POST.get('appointment_date', ''))
    appointment_time = parse_time(request.POST.get('appointment_time', ''))

    if not appointment_date or not appointment_time:
        return JsonResponse({
            "error": "A valid appointment date and time are required."
        }, status=400)

    with transaction.atomic():
        try:
            case = CounsellingRequest.objects.select_for_update().get(
                case_reference=case_reference,
                counsellor=request.user,
            )
        except CounsellingRequest.DoesNotExist:
            return JsonResponse({
                "error": "Case not found or not assigned to you."
            }, status=404)

        if case.status not in (
            CounsellingRequest.Status.ASSIGNED,
            CounsellingRequest.Status.APPROVED,
            CounsellingRequest.Status.SCHEDULED,
        ):
            return JsonResponse({
                "error": "Only assigned, approved, or scheduled cases can be scheduled."
            }, status=409)

        case.appointment_date = appointment_date
        case.appointment_time = appointment_time
        case.status = CounsellingRequest.Status.SCHEDULED
        case.save()

        create_notification(
            case,
            CounsellingNotification.Type.SCHEDULED,
            'Appointment scheduled',
            f'Your counselling appointment is scheduled for {appointment_date} at {appointment_time.strftime("%H:%M")}.',
        )

    return JsonResponse({
        "message": "Appointment scheduled successfully.",
        "case_reference": str(case.case_reference),
        "appointment_date": str(case.appointment_date),
        "appointment_time": case.appointment_time.strftime('%H:%M'),
        "status": case.status
    }, status=200)

@login_required
def counsellor_case_detail(request, case_reference):

    # Only counsellors can access this endpoint
    if request.user.role != 'COUNSELLOR':
        return JsonResponse({
            "error": "Access denied. Counsellor access only."
        }, status=403)

    # Find a case assigned specifically to this counsellor
    case = get_object_or_404(
        CounsellingRequest,
        case_reference=case_reference,
        counsellor=request.user
    )

    return JsonResponse({
        "message": "Counselling case details retrieved successfully.",
        "case": {
            "case_reference": str(case.case_reference),
            "category": case.category,
            "description": case.description,
            "status": case.status,
            "created_at": case.created_at.isoformat(),
            "updated_at": case.updated_at.isoformat(),
            "appointment_date": str(case.appointment_date) if case.appointment_date else None,
            "appointment_time": case.appointment_time.strftime('%H:%M') if case.appointment_time else None
        }
    }, status=200)
