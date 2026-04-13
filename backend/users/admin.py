# Register your models here.
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser

@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    list_display = ['username', 'email', 'role', 'city', 'eco_points', 'total_reports', 'is_active', 'created_at']
    list_filter = ['role', 'city', 'is_active']
    search_fields = ['username', 'email', 'city']
    ordering = ['-created_at']
    
    fieldsets = UserAdmin.fieldsets + (
        ('Swachhata Info', {
            'fields': ('role', 'phone', 'city', 'ward_number', 'profile_picture', 
                      'total_reports', 'resolved_reports', 'eco_points')
        }),
    )