from django.urls import path
from . import views

urlpatterns = [
    path('classify/', views.classify_view, name='ai_classify'),
    path('status/', views.ai_status, name='ai_status'),
]
