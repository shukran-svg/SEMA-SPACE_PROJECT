

import json
from datetime import timedelta
from django.utils import timezone
from django.db.models import Avg, Max, Min, Count
from django.db.models.functions import TruncDate

from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_protect

from .models import MoodCheckIn



def login_required_json(view_func):
    """Require authentication and return JSON instead of redirecting."""
    from functools import wraps

    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        if not request.user.is_authenticated:
            return JsonResponse(
                {"error": "Please log in to continue."},
                status=401
            )
        return view_func(request, *args, **kwargs)

    return wrapper


@csrf_protect
@login_required_json
@require_http_methods(["GET", "POST"])
def mood_checkins(request):

    # CREATE a mood check-in
    if request.method == "POST":
        try:
            data = json.loads(request.body)

            if not isinstance(data, dict):
                return JsonResponse(
                    {"error": "Invalid data format."},
                    status=400
                )

            mood = data.get("mood")
            stress_level = data.get("stress_level")

            if mood not in MoodCheckIn.Mood.values:
                return JsonResponse(
                    {"error": "Invalid mood selected."},
                    status=400
                )

            if (
                not isinstance(stress_level, int)
                or isinstance(stress_level, bool)
                or stress_level not in range(1, 6)
            ):
                return JsonResponse(
                    {"error": "Stress level must be between 1 and 5."},
                    status=400
                )

            checkin = MoodCheckIn.objects.create(
                student=request.user,
                mood=mood,
                stress_level=stress_level
            )

            return JsonResponse({
                "message": "Mood check-in saved successfully.",
                "id": checkin.id,
                "mood": checkin.mood,
                "stress_level": checkin.stress_level,
                "created_at": checkin.created_at.isoformat()
            }, status=201)

        except (json.JSONDecodeError, UnicodeDecodeError):
            return JsonResponse(
                {"error": "Invalid JSON data."},
                status=400
            )

    # READ personal mood history
    records = MoodCheckIn.objects.filter(student=request.user)

    checkins = [
        {
            "id": record.id,
            "mood": record.mood,
            "stress_level": record.stress_level,
            "created_at": record.created_at.isoformat()
        }
        for record in records
    ]

    return JsonResponse({"checkins": checkins})


@csrf_protect
@login_required_json
@require_http_methods(["PUT", "DELETE"])
def manage_checkin(request, checkin_id):

    # Only the owner can access this check-in
    checkin = get_object_or_404(
        MoodCheckIn,
        id=checkin_id,
        student=request.user
    )

    # DELETE a mood check-in
    if request.method == "DELETE":
        checkin.delete()

        return JsonResponse({
            "message": "Mood check-in deleted successfully."
        })

    # UPDATE a mood check-in
    try:
        data = json.loads(request.body)

        if not isinstance(data, dict):
            return JsonResponse(
                {"error": "Invalid data format."},
                status=400
            )

        mood = data.get("mood", checkin.mood)
        stress_level = data.get(
            "stress_level",
            checkin.stress_level
        )

        if mood not in MoodCheckIn.Mood.values:
            return JsonResponse(
                {"error": "Invalid mood selected."},
                status=400
            )

        if (
            not isinstance(stress_level, int)
            or isinstance(stress_level, bool)
            or stress_level not in range(1, 6)
        ):
            return JsonResponse(
                {"error": "Stress level must be between 1 and 5."},
                status=400
            )

        checkin.mood = mood
        checkin.stress_level = stress_level
        checkin.save()

        return JsonResponse({
            "message": "Mood check-in updated successfully."
        })

    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse(
            {"error": "Invalid JSON data."},
            status=400
        )
@csrf_protect
@login_required_json
@require_http_methods(["GET"])
def wellness_progress(request):

    # Get the current student's records from the last 7 days
    seven_days_ago = timezone.now() - timedelta(days=7)

    records = MoodCheckIn.objects.filter(
        student=request.user,
        created_at__gte=seven_days_ago
    ).order_by('created_at')

    # Calculate stress statistics
    statistics = records.aggregate(
        average_stress=Avg('stress_level'),
        highest_stress=Max('stress_level'),
        lowest_stress=Min('stress_level')
    )

    # Prepare records for progress charts
    progress_data = [
        {
            "id": record.id,
            "mood": record.mood,
            "stress_level": record.stress_level,
            "date": record.created_at.isoformat()
        }
        for record in records
    ]

    return JsonResponse({
        "period": "Last 7 days",
        "total_checkins": records.count(),
        "average_stress": (
            round(statistics['average_stress'], 1)
            if statistics['average_stress'] is not None
            else None
        ),
        "highest_stress": statistics['highest_stress'],
        "lowest_stress": statistics['lowest_stress'],
        "progress": progress_data
    })

@csrf_protect
@login_required_json
@require_http_methods(["GET"])
def daily_mood_summary(request):

    seven_days_ago = timezone.now() - timedelta(days=7)

    records = MoodCheckIn.objects.filter(
        student=request.user,
        created_at__gte=seven_days_ago
    )

    # Group check-ins by date
    daily_summary = (
        records
        .annotate(day=TruncDate('created_at'))
        .values('day')
        .annotate(
            total_checkins=Count('id'),
            average_stress=Avg('stress_level'),
            highest_stress=Max('stress_level'),
            lowest_stress=Min('stress_level')
        )
        .order_by('day')
    )

    summary_data = []

    for day in daily_summary:
        summary_data.append({
            "date": day['day'].isoformat(),
            "total_checkins": day['total_checkins'],
            "average_stress": round(day['average_stress'], 1),
            "highest_stress": day['highest_stress'],
            "lowest_stress": day['lowest_stress']
        })

    return JsonResponse({
        "period": "Last 7 days",
        "daily_summary": summary_data
    })