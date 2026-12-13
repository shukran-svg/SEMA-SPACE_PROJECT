from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.views.decorators.http import require_GET

from .models import Resource


@require_GET
def resource_list(request):
    resources = Resource.objects.filter(is_published=True)

    data = [
        {
            "id": resource.id,
            "title": resource.title,
            "author": resource.author,
            "category": resource.category,
            "resource_type": resource.resource_type,
            "description": resource.description,
            "content": resource.content,
            "external_link": resource.external_link,
            "cover_image_url": resource.cover_image_url,
            "created_at": resource.created_at.isoformat()
        }
        for resource in resources
    ]

    return JsonResponse({"resources": data})


@require_GET
def resource_detail(request, resource_id):
    resource = get_object_or_404(
        Resource,
        id=resource_id,
        is_published=True
    )

    data = {
        "id": resource.id,
        "title": resource.title,
        "author": resource.author,
        "category": resource.category,
        "resource_type": resource.resource_type,
        "description": resource.description,
        "content": resource.content,
        "external_link": resource.external_link,
        "cover_image_url": resource.cover_image_url,
        "created_at": resource.created_at.isoformat()
    }

    return JsonResponse({"resource": data})