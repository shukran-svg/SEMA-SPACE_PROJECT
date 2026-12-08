
from django.contrib import admin
from django import forms
from django.contrib.auth import get_user_model

from .models import CounsellingRequest

User = get_user_model()


class CounsellingRequestAdminForm(forms.ModelForm):

    class Meta:
        model = CounsellingRequest
        fields = '__all__'

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)

        self.fields['counsellor'].queryset = User.objects.filter(
            role=User.Role.COUNSELLOR
        )


@admin.register(CounsellingRequest)
class CounsellingRequestAdmin(admin.ModelAdmin):

    form = CounsellingRequestAdminForm

    list_display = (
        'case_reference',
        'category',
        'status',
        'counsellor',
        'created_at'
    )

    list_filter = ('category', 'status')

    search_fields = ('case_reference',)

    readonly_fields = (
        'case_reference',
        'created_at',
        'updated_at'
    )


    list_editable = ('counsellor', 'status')

    exclude = ('student', 'description')

    # Restrict counsellor dropdown to counsellor accounts only
    def formfield_for_foreignkey(self, db_field, request, **kwargs):

        if db_field.name == 'counsellor':
            kwargs['queryset'] = User.objects.filter(
                role=User.Role.COUNSELLOR
            )

        return super().formfield_for_foreignkey(
            db_field, request, **kwargs
        )
