from django.urls import path
from . import views

urlpatterns = [
    path('checkins/', views.mood_checkins, name='mood_checkins'),
    path('checkins/<int:checkin_id>/', views.manage_checkin, name='manage_checkin'),
    path('progress/', views.wellness_progress, name='wellness_progress'),
path(
    'daily-summary/',views.daily_mood_summary,name='daily_mood_summary'),
]
