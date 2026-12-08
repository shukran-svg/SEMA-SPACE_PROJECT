

# Register your models here.
from django.contrib import admin
from .models import Resource


@admin.register(Resource)
class ResourceAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'category',
        'is_published',
        'created_at'
    )

    list_filter = ('category', 'is_published')

    search_fields = ('title', 'description', 'content')

    list_editable = ('is_published',)

    ordering = ('-created_at',)