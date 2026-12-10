from django.contrib import admin
from django.shortcuts import redirect
from django.urls import path, include

from accounts.views import register
from django.urls import path, include

urlpatterns = [
    path('', lambda request: redirect('register')),
    path('admin/', admin.site.urls),
    path('accounts/', include('accounts.urls')),
    path('wellness/', include('wellness.urls')),
    path('resources/', include('resources.urls')),
    path('journal/', include('journal.urls')),
    path('counselling/', include('counselling.urls')),
    path('fund/', include('fund.urls')),
]
