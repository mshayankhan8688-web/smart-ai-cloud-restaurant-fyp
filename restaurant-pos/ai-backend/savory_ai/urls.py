from django.urls import path, include
from analytics.views import home_view

urlpatterns = [
    path('', home_view),
    path('api/', include('analytics.urls')),
]
