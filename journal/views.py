

# Create your views here.
import json
from functools import wraps

from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_protect

from .models import JournalEntry


def login_required_json(view_func):
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        if not request.user.is_authenticated:
            return JsonResponse(
                {"error": "Please log in to access your journal."},
                status=401
            )
        return view_func(request, *args, **kwargs)
    return wrapper


@csrf_protect
@login_required_json
@require_http_methods(["GET", "POST"])
def journal_entries(request):

    # CREATE JOURNAL ENTRY
    if request.method == "POST":
        try:
            data = json.loads(request.body)

            if not isinstance(data, dict):
                return JsonResponse(
                    {"error": "Invalid data format."},
                    status=400
                )

            title = data.get("title")
            content = data.get("content")

            if not isinstance(title, str) or not title.strip():
                return JsonResponse(
                    {"error": "Title is required."},
                    status=400
                )

            if not isinstance(content, str) or not content.strip():
                return JsonResponse(
                    {"error": "Journal content is required."},
                    status=400
                )

            entry = JournalEntry.objects.create(
                student=request.user,
                title=title.strip(),
                content=content.strip()
            )

            return JsonResponse({
                "message": "Journal entry saved successfully.",
                "id": entry.id,
                "title": entry.title,
                "content": entry.content
            }, status=201)

        except (json.JSONDecodeError, UnicodeDecodeError):
            return JsonResponse(
                {"error": "Invalid JSON data."},
                status=400
            )

    # READ PERSONAL JOURNAL ENTRIES
    entries = JournalEntry.objects.filter(student=request.user)

    data = [
        {
            "id": entry.id,
            "title": entry.title,
            "content": entry.content,
            "created_at": entry.created_at.isoformat(),
            "updated_at": entry.updated_at.isoformat()
        }
        for entry in entries
    ]

    return JsonResponse({"entries": data})


@csrf_protect
@login_required_json
@require_http_methods(["PUT", "DELETE"])
def manage_journal_entry(request, entry_id):

    entry = get_object_or_404(
        JournalEntry,
        id=entry_id,
        student=request.user
    )

    # DELETE ENTRY
    if request.method == "DELETE":
        entry.delete()

        return JsonResponse({
            "message": "Journal entry deleted successfully."
        })

    # UPDATE ENTRY
    try:
        data = json.loads(request.body)

        if not isinstance(data, dict):
            return JsonResponse(
                {"error": "Invalid data format."},
                status=400
            )

        title = data.get("title", entry.title)
        content = data.get("content", entry.content)

        if not isinstance(title, str) or not title.strip():
            return JsonResponse(
                {"error": "Title is required."},
                status=400
            )

        if not isinstance(content, str) or not content.strip():
            return JsonResponse(
                {"error": "Journal content is required."},
                status=400
            )

        entry.title = title.strip()
        entry.content = content.strip()
        entry.save()

        return JsonResponse({
            "message": "Journal entry updated successfully."
        })

    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse(
            {"error": "Invalid JSON data."},
            status=400
        )