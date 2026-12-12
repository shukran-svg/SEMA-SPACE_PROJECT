from django.urls import path
from . import views

urlpatterns = [
    path('', views.counselling_requests, name='counselling_requests'),
    path('notifications/', views.student_notifications, name='student_notifications'),
    path('notifications/read-all/', views.mark_all_notifications_read, name='mark_all_notifications_read'),
    path('notifications/<int:notification_id>/read/', views.mark_notification_read, name='mark_notification_read'),

    path(
        '<uuid:case_reference>/', views.counselling_request_detail, name='counselling_request_detail'),
    path(
        'counsellor/dashboard/', views.counsellor_dashboard, name='counsellor_dashboard'),
    path(
        'counsellor/pending/', views.pending_cases, name='pending_cases'),
    path(
        'counsellor/case/<uuid:case_reference>/approve/', views.approve_case, name='approve_case'),
    path(
        'counsellor/case/<uuid:case_reference>/reject/', views.reject_case, name='reject_case'),
    path(
        'counsellor/case/<uuid:case_reference>/edit/', views.edit_case, name='edit_case'),
    path(
        'counsellor/case/<uuid:case_reference>/complete/', views.complete_case, name='complete_case'),
    path(
        'counsellor/case/<uuid:case_reference>/delete/', views.delete_case, name='delete_case'),

    path(
        'counsellor/case/<uuid:case_reference>/status/', views.update_case_status, name='update_case_status'),
    path(
        'counsellor/case/<uuid:case_reference>/schedule/', views.schedule_appointment, name='schedule_appointment'),
path(
    'counsellor/case/<uuid:case_reference>/',views.counsellor_case_detail,name='counsellor_case_detail'),

]
