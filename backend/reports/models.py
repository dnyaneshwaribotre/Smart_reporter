# from django.db import models
# from django.conf import settings


# class Report(models.Model):
#     STATUS_CHOICES = [
#         ('pending', 'Pending'),
#         ('in_progress', 'In Progress'),
#         ('resolved', 'Resolved'),
#         ('rejected', 'Rejected'),
#     ]

#     CATEGORY_CHOICES = [
#         ('garbage', 'Garbage/Waste'),
#         ('pothole', 'Pothole'),
#         ('drainage', 'Drainage Issue'),
#         ('street_light', 'Street Light'),
#         ('water_leakage', 'Water Leakage'),
#         ('open_defecation', 'Open Defecation'),
#         ('sewage', 'Sewage Problem'),
#         ('encroachment', 'Encroachment'),
#         ('other', 'Other'),
#     ]

#     PRIORITY_CHOICES = [
#         ('low', 'Low'),
#         ('medium', 'Medium'),
#         ('high', 'High'),
#         ('urgent', 'Urgent'),
#     ]

#     reporter = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
#                                   related_name='reports')
#     title = models.CharField(max_length=200)
#     description = models.TextField()
#     category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
#     status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
#     priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='medium')

#     # Location
#     latitude = models.FloatField()
#     longitude = models.FloatField()
#     address = models.CharField(max_length=500)
#     ward_number = models.CharField(max_length=20, blank=True)
#     city = models.CharField(max_length=100, blank=True)

#     # Images
#     image = models.ImageField(upload_to='reports/', blank=True, null=True)
#     image_after = models.ImageField(upload_to='reports/after/', blank=True, null=True)

#     # AI Fields
#     ai_category = models.CharField(max_length=50, blank=True)
#     ai_confidence = models.FloatField(default=0.0)
#     ai_description = models.TextField(blank=True)
#     ai_priority = models.CharField(max_length=20, blank=True)

#     # Admin fields
#     assigned_to = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
#                                      null=True, blank=True, related_name='assigned_reports')
#     admin_notes = models.TextField(blank=True)
#     resolved_at = models.DateTimeField(null=True, blank=True)
#     upvotes = models.IntegerField(default=0)

#     created_at = models.DateTimeField(auto_now_add=True)
#     updated_at = models.DateTimeField(auto_now=True)

#     def __str__(self):
#         return f"{self.title} - {self.status}"

#     class Meta:
#         db_table = 'reports'
#         ordering = ['-created_at']


# class ReportUpvote(models.Model):
#     report = models.ForeignKey(Report, on_delete=models.CASCADE, related_name='upvote_records')
#     user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
#     created_at = models.DateTimeField(auto_now_add=True)

#     class Meta:
#         unique_together = ['report', 'user']


# class ReportComment(models.Model):
#     report = models.ForeignKey(Report, on_delete=models.CASCADE, related_name='comments')
#     user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
#     text = models.TextField()
#     created_at = models.DateTimeField(auto_now_add=True)

#     class Meta:
#         ordering = ['created_at']

#     def __str__(self):
#         return f"Comment by {self.user.username} on {self.report.title}"


# class StatusUpdate(models.Model):
#     report = models.ForeignKey(Report, on_delete=models.CASCADE, related_name='status_updates')
#     updated_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
#     old_status = models.CharField(max_length=20)
#     new_status = models.CharField(max_length=20)
#     note = models.TextField(blank=True)
#     created_at = models.DateTimeField(auto_now_add=True)

#     class Meta:
#         ordering = ['-created_at']

from django.db import models
from django.conf import settings


# ==========================
# MAIN REPORT MODEL (UNCHANGED)
# ==========================
class Report(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('in_progress', 'In Progress'),
        ('resolved', 'Resolved'),
        ('rejected', 'Rejected'),
    ]

    CATEGORY_CHOICES = [
        ('garbage', 'Garbage/Waste'),
        ('pothole', 'Pothole'),
        ('drainage', 'Drainage Issue'),
        ('street_light', 'Street Light'),
        ('water_leakage', 'Water Leakage'),
        ('open_defecation', 'Open Defecation'),
        ('sewage', 'Sewage Problem'),
        ('encroachment', 'Encroachment'),
        ('other', 'Other'),
    ]

    PRIORITY_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('urgent', 'Urgent'),
    ]

    reporter = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reports')
    title = models.CharField(max_length=200)
    description = models.TextField()
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='medium')

    latitude = models.FloatField()
    longitude = models.FloatField()
    address = models.CharField(max_length=500)
    ward_number = models.CharField(max_length=20, blank=True)
    city = models.CharField(max_length=100, blank=True)

    image = models.ImageField(upload_to='reports/', blank=True, null=True)
    image_after = models.ImageField(upload_to='reports/after/', blank=True, null=True)

    ai_category = models.CharField(max_length=50, blank=True)
    ai_confidence = models.FloatField(default=0.0)
    ai_description = models.TextField(blank=True)
    ai_priority = models.CharField(max_length=20, blank=True)

    assigned_to = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
                                     null=True, blank=True, related_name='assigned_reports')
    admin_notes = models.TextField(blank=True)
    resolved_at = models.DateTimeField(null=True, blank=True)
    upvotes = models.IntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title} - {self.status}"

    class Meta:
        db_table = 'reports'
        ordering = ['-created_at']


# ==========================
# CHAT SYSTEM (NEW ADDITION)
# ==========================
class ChatMessage(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True)
    message = models.TextField()
    ai_response = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.message[:50]


# ==========================
# EXISTING RELATED MODELS
# ==========================
class ReportUpvote(models.Model):
    report = models.ForeignKey(Report, on_delete=models.CASCADE, related_name='upvote_records')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['report', 'user']


class ReportComment(models.Model):
    report = models.ForeignKey(Report, on_delete=models.CASCADE, related_name='comments')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f"Comment by {self.user.username} on {self.report.title}"


class StatusUpdate(models.Model):
    report = models.ForeignKey(Report, on_delete=models.CASCADE, related_name='status_updates')
    updated_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    old_status = models.CharField(max_length=20)
    new_status = models.CharField(max_length=20)
    note = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']