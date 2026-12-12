from django.contrib.auth.models import AbstractUser
from django.http import JsonResponse
from django.contrib.auth import authenticate, login, logout
from django.views.decorators.http import require_http_methods, require_POST
from django.views.decorators.csrf import csrf_protect

from .forms import StudentRegistrationForm
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie

ROLE_REDIRECTS = {
    'ADMIN': '/admin/',
    'STUDENT': '/student/dashboard/',
    'COUNSELLOR': '/counsellor/dashboard/',
}
from django.middleware.csrf import get_token

@ensure_csrf_cookie
@require_http_methods(["GET"])
def get_csrf_token(request):
    return JsonResponse({
        "csrfToken": get_token(request),
        "message": "CSRF cookie set successfully."
    })

@csrf_protect
@require_http_methods(["GET", "POST"])
def register(request):
    if request.method == "POST":
        form = StudentRegistrationForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)

            return JsonResponse({
                "message": "Account created successfully.",
                "username": user.username,
                "role": user.role
            }, status=201)

        return JsonResponse({
            "errors": form.errors}, status=400)

    return JsonResponse({
        "message": "Send a POST request with username, password1, password2, and role."})


@csrf_protect
@require_http_methods(["POST"])
def user_login(request):
    username = request.POST.get("username")
    password = request.POST.get("password")

    user = authenticate(
        request, username=username, password=password)

    if user is not None:
        login(request, user)

        return JsonResponse({
            "message": "Login  successful.",
            "username":user.username,
            "role": user.role})

    return JsonResponse({
        "error": "Invalid username or password."
    }, status=401)


@require_POST
def user_logout(request):
    if not request.user.is_authenticated:
        return JsonResponse({
            "error": "You are not logged in."
        }, status=401)

    logout(request)

    return JsonResponse({
        "message": "Logout successful"
    })
