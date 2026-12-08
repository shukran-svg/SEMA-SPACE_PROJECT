from django.urls import path
from django.contrib.auth import login, logout
from . import views

urlpatterns = [
    path('register/', views.register, name='register'),
    path('login/', views.user_login, name='login'),
    path('logout/', views.user_logout, name='logout'),
    path('csrf/', views.get_csrf_token, name='csrf_token'),
]
