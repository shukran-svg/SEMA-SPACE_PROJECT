from django.urls import path
from . import views

urlpatterns = [
    path('', views.journal_entries, name='journal_entries'),
    path('<int:entry_id>/', views.manage_journal_entry, name='manage_journal_entry'),
]