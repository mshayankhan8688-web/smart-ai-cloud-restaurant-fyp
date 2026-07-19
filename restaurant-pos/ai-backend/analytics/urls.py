from django.urls import path
from analytics import views

urlpatterns = [
    path('health', views.health_view),
    path('analytics/forecast', views.forecast_view),
    path('analytics/waste-revenue', views.waste_revenue_view),
    path('analytics/sentiment', views.sentiment_view),
    path('chat', views.chat_view),
]
