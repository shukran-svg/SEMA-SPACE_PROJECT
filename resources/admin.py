from django.contrib import admin
from .models import Resource


@admin.register(Resource)
class ResourceAdmin(admin.ModelAdmin):

    list_display = (
        'title',
        'category',
        'resource_type',
        'is_published',
        'created_at'
    )

    list_filter = (
        'category',
        'resource_type',
        'is_published'
    )

    search_fields = (
        'title',
        'description',
        'content'
    )

    list_editable = (
        'resource_type',
        'is_published'
    )

    ordering = ('-created_at',)