# from django.urls import path
# from . import views

# urlpatterns = [
#     path('', views.reports_list_create, name='reports_list_create'),
#     path('<int:pk>/', views.report_detail, name='report_detail'),
#     path('<int:pk>/upvote/', views.upvote_report, name='upvote_report'),
#     path('<int:pk>/comment/', views.add_comment, name='add_comment'),
#     path('stats/', views.report_stats, name='report_stats'),
#     path('public-stats/', views.public_stats, name='public_stats'),
# ]

from django.urls import path
from . import views
from .views import ReportChatView

urlpatterns = [
    # 🔹 Chat API
    path('chat/', ReportChatView.as_view()),

    # 🔹 Report APIs
    path('', views.reports_list_create, name='reports_list_create'),
    path('<int:pk>/', views.report_detail, name='report_detail'),
    path('<int:pk>/upvote/', views.upvote_report, name='upvote_report'),
    path('<int:pk>/comment/', views.add_comment, name='add_comment'),
    path('stats/', views.report_stats, name='report_stats'),
    path('public-stats/', views.public_stats, name='public_stats'),
]