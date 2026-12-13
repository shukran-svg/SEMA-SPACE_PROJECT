import json
from functools import wraps

from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.contrib.auth import get_user_model
from django.contrib.auth.decorators import login_required
from django.views.decorators.http import require_http_methods, require_POST, require_GET
from django.views.decorators.csrf import csrf_protect
from django.utils.dateparse import parse_date, parse_time

from .models import CounsellingRequest

User = get_user_model()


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

    if request.method == "POST":

        if request.user.role != User.Role.STUDENT:
            return JsonResponse(
                {"error": "Student access only."},
                status=403
            )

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

    if request.user.role != User.Role.STUDENT:
        return JsonResponse(
            {"error": "Student access only."},
            status=403
        )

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
# STUDENT VIEW INDIVIDUAL REQUEST
# ==========================================

@csrf_protect
@login_required_json
@require_GET
def counselling_request_detail(request, case_reference):

    if request.user.role != User.Role.STUDENT:
        return JsonResponse(
            {"error": "Student access only."},
            status=403
        )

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
# ADMIN VIEW COUNSELLING REQUESTS
# ==========================================

@login_required_json
@require_GET
def admin_counselling_requests(request):

    if request.user.role != User.Role.ADMIN:
        return JsonResponse(
            {"error": "Administrator access only."},
            status=403
        )

    requests = CounsellingRequest.objects.select_related(
        'student', 'counsellor'
    ).order_by('-created_at')

    counsellors = User.objects.filter(
        role=User.Role.COUNSELLOR
    ).values('id', 'username')

    data = [
        {
            "case_reference": str(item.case_reference),
            "student": item.student.username,
            "category": item.category,
            "description": item.description,
            "status": item.status,
            "counsellor": (
                item.counsellor.username
                if item.counsellor else None
            ),
            "created_at": item.created_at.isoformat()
        }
        for item in requests
    ]

    return JsonResponse({
        "requests": data,
        "counsellors": list(counsellors)
    })


# ==========================================
# ADMIN APPROVE AND ASSIGN COUNSELLOR
# ==========================================

@csrf_protect
@login_required_json
@require_POST
def admin_assign_counsellor(request, case_reference):

    if request.user.role != User.Role.ADMIN:
        return JsonResponse(
            {"error": "Administrator access only."},
            status=403
        )

    try:
        data = json.loads(request.body)

        if not isinstance(data, dict):
            return JsonResponse(
                {"error": "Invalid data format."},
                status=400
            )

        counsellor_id = data.get("counsellor_id")

        if not counsellor_id:
            return JsonResponse(
                {"error": "Please select a counsellor."},
                status=400
            )

        try:
            counsellor = User.objects.get(
                id=counsellor_id,
                role=User.Role.COUNSELLOR
            )
        except User.DoesNotExist:
            return JsonResponse(
                {"error": "Selected counsellor does not exist."},
                status=404
            )

        try:
            case = CounsellingRequest.objects.get(
                case_reference=case_reference
            )
        except CounsellingRequest.DoesNotExist:
            return JsonResponse(
                {"error": "Counselling request not found."},
                status=404
            )

        if case.status != CounsellingRequest.Status.PENDING:
            return JsonResponse(
                {"error": "This request has already been reviewed."},
                status=400
            )

        case.counsellor = counsellor
        case.status = CounsellingRequest.Status.ASSIGNED
        case.save()

        return JsonResponse({
            "message": "Counselling request approved and assigned successfully.",
            "case_reference": str(case.case_reference),
            "counsellor": counsellor.username,
            "status": case.status
        }, status=200)

    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse(
            {"error": "Invalid JSON data."},
            status=400
        )


# ==========================================
# COUNSELLOR DASHBOARD
# ==========================================

@login_required_json
@require_GET
def counsellor_dashboard(request):

    if request.user.role != User.Role.COUNSELLOR:
        return JsonResponse(
            {"error": "Counsellor access only."},
            status=403
        )

    assigned_cases = CounsellingRequest.objects.filter(
        counsellor=request.user,
        status__in=[
            CounsellingRequest.Status.ASSIGNED,
            CounsellingRequest.Status.SCHEDULED,
            CounsellingRequest.Status.COMPLETED,
            CounsellingRequest.Status.CANCELLED
        ]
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

@login_required_json
@require_POST
def update_case_status(request, case_reference):

    if request.user.role != User.Role.COUNSELLOR:
        return JsonResponse(
            {"error": "Counsellor access only."},
            status=403
        )

    try:
        case = CounsellingRequest.objects.get(
            case_reference=case_reference,
            counsellor=request.user
        )
    except CounsellingRequest.DoesNotExist:
        return JsonResponse(
            {"error": "Case not found or not assigned to you."},
            status=404
        )

    new_status = request.POST.get('status')

    allowed_statuses = [
        CounsellingRequest.Status.SCHEDULED,
        CounsellingRequest.Status.COMPLETED,
        CounsellingRequest.Status.CANCELLED
    ]

    if new_status not in allowed_statuses:
        return JsonResponse(
            {"error": "Invalid status."},
            status=400
        )

    case.status = new_status
    case.save()

    return JsonResponse({
        "message": "Case status updated successfully.",
        "case_reference": str(case.case_reference),
        "new_status": case.status
    })


# ==========================================
# COUNSELLOR SCHEDULE APPOINTMENT
# ==========================================

@login_required_json
@require_POST
def schedule_appointment(request, case_reference):

    if request.user.role != User.Role.COUNSELLOR:
        return JsonResponse(
            {"error": "Counsellor access only."},
            status=403
        )

    try:
        case = CounsellingRequest.objects.get(
            case_reference=case_reference,
            counsellor=request.user
        )
    except CounsellingRequest.DoesNotExist:
        return JsonResponse(
            {"error": "Case not found or not assigned to you."},
            status=404
        )

    if case.status in [
        CounsellingRequest.Status.COMPLETED,
        CounsellingRequest.Status.CANCELLED
    ]:
        return JsonResponse(
            {"error": "Cannot schedule a completed or cancelled case."},
            status=400
        )

    appointment_date = parse_date(
        request.POST.get('appointment_date', '')
    )

    appointment_time = parse_time(
        request.POST.get('appointment_time', '')
    )

    if not appointment_date or not appointment_time:
        return JsonResponse(
            {"error": "A valid appointment date and time are required."},
            status=400
        )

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
    })


# ==========================================
# COUNSELLOR VIEW CASE DETAILS
# ==========================================

@login_required_json
@require_GET
def counsellor_case_detail(request, case_reference):

    if request.user.role != User.Role.COUNSELLOR:
        return JsonResponse(
            {"error": "Counsellor access only."},
            status=403
        )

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
            "appointment_date": (
                str(case.appointment_date)
                if case.appointment_date else None
            ),
            "appointment_time": (
                case.appointment_time.strftime('%H:%M')
                if case.appointment_time else None
            )
        }
    })