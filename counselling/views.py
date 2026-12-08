import json
from functools import wraps

from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.views.decorators.http import require_http_methods, require_POST
from django.views.decorators.csrf import csrf_protect
from django.contrib.auth.decorators import login_required
from django.utils.dateparse import parse_date, parse_time

from .models import CounsellingRequest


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
# COUNSELLOR DASHBOARD
# ==========================================

@login_required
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

    try:
        case = CounsellingRequest.objects.get(
            case_reference=case_reference,
            counsellor=request.user
        )

    except CounsellingRequest.DoesNotExist:
        return JsonResponse({
            "error": "Case not found or not assigned to you."
        }, status=404)

    new_status = request.POST.get('status')

    allowed_statuses = [
        CounsellingRequest.Status.SCHEDULED,
        CounsellingRequest.Status.COMPLETED,
        CounsellingRequest.Status.CANCELLED
    ]

    if new_status not in allowed_statuses:
        return JsonResponse({
            "error": "Invalid status."
        }, status=400)

    case.status = new_status
    case.save()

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

    try:
        case = CounsellingRequest.objects.get(
            case_reference=case_reference,
            counsellor=request.user
        )

    except CounsellingRequest.DoesNotExist:
        return JsonResponse({
            "error": "Case not found or not assigned to you."
        }, status=404)

    if case.status in [
        CounsellingRequest.Status.COMPLETED,
        CounsellingRequest.Status.CANCELLED
    ]:
        return JsonResponse({
            "error": "Cannot schedule a completed or cancelled case."
        }, status=400)

    appointment_date = parse_date(
        request.POST.get('appointment_date', '')
    )

    appointment_time = parse_time(
        request.POST.get('appointment_time', '')
    )

    if not appointment_date or not appointment_time:
        return JsonResponse({
            "error": "A valid appointment date and time are required."
        }, status=400)

    case.appointment_date = appointment_date
    case.appointment_time = appointment_time
    case.status = CounsellingRequest.Status.SCHEDULED
    case.save()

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
