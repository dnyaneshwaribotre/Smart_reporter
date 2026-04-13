# from django.contrib import admin
# from .models import Report, ReportComment, StatusUpdate, ReportUpvote


# @admin.register(Report)
# class ReportAdmin(admin.ModelAdmin):
#     list_display = ['title', 'category', 'status', 'priority', 'reporter', 'city', 'created_at']
#     list_filter = ['status', 'category', 'priority', 'city']
#     search_fields = ['title', 'description', 'address', 'reporter__username']
#     readonly_fields = ['created_at', 'updated_at', 'ai_category', 'ai_confidence']
#     ordering = ['-created_at']


# @admin.register(ReportComment)
# class ReportCommentAdmin(admin.ModelAdmin):
#     list_display = ['report', 'user', 'created_at']
#     ordering = ['-created_at']


# admin.site.register(StatusUpdate)
# admin.site.register(ReportUpvote)
from django.contrib import admin
from .models import Report, ReportComment, StatusUpdate, ReportUpvote

@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ['title', 'category', 'status', 'priority', 'reporter', 'city', 'ward_number', 'created_at']
    list_filter = ['status', 'category', 'priority', 'city']
    search_fields = ['title', 'description', 'address', 'reporter__username']
    ordering = ['-created_at']
    readonly_fields = ['created_at', 'ai_category', 'ai_confidence', 'ai_priority']
    
    # Allow admin to change status directly from list view
    list_editable = ['status', 'priority']

@admin.register(ReportComment)
class ReportCommentAdmin(admin.ModelAdmin):
    list_display = ['report', 'user', 'created_at']
    search_fields = ['report__title', 'user__username']

@admin.register(StatusUpdate)
class StatusUpdateAdmin(admin.ModelAdmin):
    list_display = ['report', 'updated_by', 'old_status', 'new_status', 'created_at']
    list_filter = ['old_status', 'new_status']