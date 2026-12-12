from django import forms
from django.contrib.auth.forms import UserCreationForm
from .models import User


class StudentRegistrationForm(UserCreationForm):
    role = forms.ChoiceField(
        choices=[
            (User.Role.STUDENT, 'Student'),
            (User.Role.COUNSELLOR, 'Counsellor'),
        ]
    )

    class Meta:
        model = User
        fields = ['username', 'role']

    def clean_role(self):
        role = self.cleaned_data['role']
        if role not in (User.Role.STUDENT, User.Role.COUNSELLOR):
            raise forms.ValidationError('Invalid registration role.')
        return role

    def save(self, commit=True):
        user = super().save(commit=False)
        user.role = self.cleaned_data['role']

        if commit:
            user.save()

        return user
