from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):

    list_display = (
        'username',
        'role',
        'is_active',
        'is_staff'
    )

    fieldsets = UserAdmin.fieldsets + (
        ('SemaSpace Role', {
            'fields': ('role',)
        }),
    )

    add_fieldsets = UserAdmin.add_fieldsets + (
        ('SemaSpace Role', {
            'fields': ('role',)
        }),
    )

    def save_model(self, request, obj, form, change):
        if obj.role == User.Role.ADMIN:
            obj.is_staff = True
            obj.is_superuser = True
        elif not obj.is_superuser:
            obj.is_staff = False

        super().save_model(request, obj, form, change)