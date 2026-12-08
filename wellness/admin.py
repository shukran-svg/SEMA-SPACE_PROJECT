

# Register your models here.
from django.contrib import admin
from .models import MoodCheckIn


@admin.register(MoodCheckIn)
class MoodCheckInAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'student',
        'mood',
        'stress_level',
        'created_at'
    )

    list_filter = (
        'mood',
        'stress_level',
        'created_at'
    )

    search_fields = ('student__username',)

    ordering = ('-created_at',)
