
from django import forms
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth import get_user_model

User = get_user_model()


class StudentRegistrationForm(UserCreationForm):

    class Meta:
        model = User
        fields = ["username"]

    def clean_username(self):
        username = self.cleaned_data.get("username")

        if User.objects.filter(username__iexact=username).exists():
            raise forms.ValidationError(
                "This username is already taken. Please choose another."
            )

        return username

    def save(self, commit=True):
        user = super().save(commit=False)
        user.role = User.Role.STUDENT

        if commit:
            user.save()

        return user
