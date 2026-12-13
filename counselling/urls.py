from django.urls import path
from . import views

urlpatterns = [
    path('', views.counselling_requests, name='counselling_requests'),

    path(
        '<uuid:case_reference>/', views.counselling_request_detail, name='counselling_request_detail'),
    path(
        'counsellor/dashboard/', views.counsellor_dashboard, name='counsellor_dashboard'),

    path(
        'counsellor/case/<uuid:case_reference>/status/', views.update_case_status, name='update_case_status'),
    path(
        'counsellor/case/<uuid:case_reference>/schedule/', views.schedule_appointment, name='schedule_appointment'),
path(
    'counsellor/case/<uuid:case_reference>/',views.counsellor_case_detail,name='counsellor_case_detail'),


path(
    'admin/requests/',
    views.admin_counselling_requests,
    name='admin_counselling_requests'
),

path(
    'admin/requests/<uuid:case_reference>/assign/',
    views.admin_assign_counsellor,
    name='admin_assign_counsellor'
),

]
