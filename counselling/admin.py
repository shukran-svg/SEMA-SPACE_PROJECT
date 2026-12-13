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

    def clean(self):
        cleaned_data = super().clean()

        status = cleaned_data.get('status')
        counsellor = cleaned_data.get('counsellor')

        if status == CounsellingRequest.Status.ASSIGNED and not counsellor:
            raise forms.ValidationError(
                "You must select a counsellor before approving this request."
            )

        if counsellor and status == CounsellingRequest.Status.PENDING:
            cleaned_data['status'] = CounsellingRequest.Status.ASSIGNED

        return cleaned_data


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
        'student',
        'description',
        'created_at',
        'updated_at'
    )

    list_editable = ('counsellor', 'status')

    def formfield_for_foreignkey(self, db_field, request, **kwargs):

        if db_field.name == 'counsellor':
            kwargs['queryset'] = User.objects.filter(
                role=User.Role.COUNSELLOR
            )

        return super().formfield_for_foreignkey(
            db_field, request, **kwargs
        )