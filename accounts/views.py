from django.http import JsonResponse
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.views.decorators.http import require_http_methods, require_POST, require_GET
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from django.db import IntegrityError, transaction

from .forms import StudentRegistrationForm


# ==========================================
# CSRF TOKEN
# ==========================================

@ensure_csrf_cookie
def get_csrf_token(request):
    from django.middleware.csrf import get_token

    return JsonResponse({
        "message": "CSRF cookie set successfully.",
        "csrfToken": get_token(request)
    })


# ==========================================
# STUDENT REGISTRATION
# ==========================================

@csrf_protect
@require_http_methods(["GET", "POST"])
def register(request):

    if request.method == "POST":

        form = StudentRegistrationForm(request.POST)

        if form.is_valid():

            try:
                with transaction.atomic():
                    user = form.save()

                return JsonResponse({
                    "message": "Account created successfully.",
                    "username": user.username,
                    "role": user.role
                }, status=201)

            except IntegrityError:
                return JsonResponse({
                    "errors": {
                        "username": [
                            "This username is already taken. Please choose another."
                        ]
                    }
                }, status=400)

        return JsonResponse({
            "errors": form.errors
        }, status=400)

    return JsonResponse({
        "message": "Send a POST request with username, password1 and password2."
    })


# ==========================================
# USER LOGIN
# ==========================================
@csrf_protect
@require_http_methods(["POST"])
def user_login(request):

    username = request.POST.get("username", "").strip()
    password = request.POST.get("password", "")
    login_type = request.POST.get("login_type", "").upper()

    allowed_roles = ["ADMIN", "STUDENT", "COUNSELLOR"]

    if login_type not in allowed_roles:
        return JsonResponse({
            "error": "Please select a valid login option."
        }, status=400)

    user = authenticate(
        request,
        username=username,
        password=password
    )

    if user is None:
        return JsonResponse({
            "error": "Invalid username or password."
        }, status=401)

    if user.role != login_type:
        return JsonResponse({
            "error": f"This account is not registered for {login_type.lower()} login."
        }, status=403)

    login(request, user)

    return JsonResponse({
        "message": "Login successful.",
        "username": user.username,
        "role": user.role
    })
# ==========================================
# VERIFY AUTHENTICATED SESSION
# ==========================================

@login_required
@require_GET
def current_user(request):

    return JsonResponse({
        "username": request.user.username,
        "role": request.user.role
    })


# ==========================================
# USER LOGOUT
# ==========================================

@require_POST
def user_logout(request):

    if not request.user.is_authenticated:
        return JsonResponse({
            "error": "You are not logged in."
        }, status=401)

    logout(request)

    return JsonResponse({
        "message": "Logout successful."
    })