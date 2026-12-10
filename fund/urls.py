from django.urls import path
from . import views

urlpatterns = [
    path('overview/', views.fund_overview, name='fund_overview'),

    path(
        'apply/', views.submit_support_application, name='submit_support_application'),

    path(
        'my-applications/', views.my_support_applications, name='my_support_applications'),

    path(
        'admin/applications/', views.admin_support_applications, name='admin_support_applications'),
    path(
        'admin/applications/<int:application_id>/review/', views.review_support_application,
        name='review_support_application'),
    path(
        'admin/applications/<int:application_id>/disburse/', views.record_disbursement,
        name='record_disbursement'),
    path(
        'payment/callback/', views.mpesa_callback, name='mpesa_callback'),
    path(
        'donate/', views.initiate_donation, name='initiate_donation'),
    path('my-donations/', views.my_donations, name='my_donations'),
]
