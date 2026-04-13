# # from django.contrib import admin
# # from django.urls import path, include
# # from django.conf import settings
# # from django.conf.urls.static import static

# # urlpatterns = [
# #     path('admin/', admin.site.urls),
# #     path('api/auth/', include('users.urls')),
# #     path('api/reports/', include('reports.urls')),
# #     path('api/ai/', include('ai_service.urls')),
# # ] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

# from django.contrib import admin
# from django.urls import path, include
# from django.conf import settings
# from django.conf.urls.static import static

# urlpatterns = [
#     # Admin
#     path('admin/', admin.site.urls),

#     # Auth APIs
#     path('api/auth/', include('users.urls')),

#     # Reports APIs (from BOTH snippets)
#     path('api/reports/', include('reports.urls')),

#     # AI APIs
#     path('api/ai/', include('ai_service.urls')),
# ]

# # Media files
# urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import HttpResponse  # 👈 ADD THIS

# 👇 ADD THIS FUNCTION
def home(request):
    return HttpResponse("Backend running 🚀")

urlpatterns = [
    path('', home),  # 👈 ADD THIS LINE

    path('admin/', admin.site.urls),
    path('api/auth/', include('users.urls')),
    path('api/reports/', include('reports.urls')),
    path('api/ai/', include('ai_service.urls')),
]

urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)