# from rest_framework import serializers
# from .models import Report, ReportComment, StatusUpdate, ReportUpvote
# from users.serializers import UserSerializer


# class ReportCommentSerializer(serializers.ModelSerializer):
#     user = UserSerializer(read_only=True)

#     class Meta:
#         model = ReportComment
#         fields = ['id', 'user', 'text', 'created_at']
#         read_only_fields = ['id', 'user', 'created_at']


# class StatusUpdateSerializer(serializers.ModelSerializer):
#     updated_by = UserSerializer(read_only=True)

#     class Meta:
#         model = StatusUpdate
#         fields = ['id', 'updated_by', 'old_status', 'new_status', 'note', 'created_at']


# class ReportSerializer(serializers.ModelSerializer):
#     reporter = UserSerializer(read_only=True)
#     assigned_to = UserSerializer(read_only=True)
#     comments = ReportCommentSerializer(many=True, read_only=True)
#     status_updates = StatusUpdateSerializer(many=True, read_only=True)
#     image_url = serializers.SerializerMethodField()
#     image_after_url = serializers.SerializerMethodField()
#     has_upvoted = serializers.SerializerMethodField()

#     class Meta:
#         model = Report
#         fields = [
#             'id', 'reporter', 'title', 'description', 'category', 'status',
#             'priority', 'latitude', 'longitude', 'address', 'ward_number', 'city',
#             'image', 'image_url', 'image_after', 'image_after_url',
#             'ai_category', 'ai_confidence', 'ai_description', 'ai_priority',
#             'assigned_to', 'admin_notes', 'resolved_at', 'upvotes', 'has_upvoted',
#             'comments', 'status_updates', 'created_at', 'updated_at'
#         ]
#         read_only_fields = ['id', 'reporter', 'upvotes', 'created_at', 'updated_at',
#                             'ai_category', 'ai_confidence', 'ai_description', 'ai_priority']

#     def get_image_url(self, obj):
#         if obj.image:
#             request = self.context.get('request')
#             if request:
#                 return request.build_absolute_uri(obj.image.url)
#         return None

#     def get_image_after_url(self, obj):
#         if obj.image_after:
#             request = self.context.get('request')
#             if request:
#                 return request.build_absolute_uri(obj.image_after.url)
#         return None

#     def get_has_upvoted(self, obj):
#         request = self.context.get('request')
#         if request and request.user.is_authenticated:
#             return ReportUpvote.objects.filter(report=obj, user=request.user).exists()
#         return False


# class ReportCreateSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Report
#         fields = ['title', 'description', 'category', 'latitude', 'longitude',
#                   'address', 'ward_number', 'city', 'image']


# class ReportUpdateSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Report
#         fields = ['status', 'priority', 'admin_notes', 'assigned_to', 'image_after']


# class ReportStatsSerializer(serializers.Serializer):
#     total = serializers.IntegerField()
#     pending = serializers.IntegerField()
#     in_progress = serializers.IntegerField()
#     resolved = serializers.IntegerField()
#     rejected = serializers.IntegerField()
#     by_category = serializers.DictField()
#     by_ward = serializers.DictField()
#     resolution_rate = serializers.FloatField()


from rest_framework import serializers
from .models import Report, ReportComment, StatusUpdate, ReportUpvote
from users.serializers import UserSerializer


# ==========================
# COMMENT SERIALIZER
# ==========================
class ReportCommentSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = ReportComment
        fields = ['id', 'user', 'text', 'created_at']
        read_only_fields = ['id', 'user', 'created_at']


# ==========================
# STATUS UPDATE SERIALIZER
# ==========================
class StatusUpdateSerializer(serializers.ModelSerializer):
    updated_by = UserSerializer(read_only=True)

    class Meta:
        model = StatusUpdate
        fields = ['id', 'updated_by', 'old_status', 'new_status', 'note', 'created_at']


# ==========================
# MAIN REPORT SERIALIZER (FULL VERSION)
# ==========================
class ReportSerializer(serializers.ModelSerializer):
    reporter = UserSerializer(read_only=True)
    assigned_to = UserSerializer(read_only=True)
    comments = ReportCommentSerializer(many=True, read_only=True)
    status_updates = StatusUpdateSerializer(many=True, read_only=True)

    image_url = serializers.SerializerMethodField()
    image_after_url = serializers.SerializerMethodField()
    has_upvoted = serializers.SerializerMethodField()

    class Meta:
        model = Report
        fields = [
            'id', 'reporter', 'title', 'description', 'category', 'status',
            'priority', 'latitude', 'longitude', 'address', 'ward_number', 'city',
            'image', 'image_url', 'image_after', 'image_after_url',
            'ai_category', 'ai_confidence', 'ai_description', 'ai_priority',
            'assigned_to', 'admin_notes', 'resolved_at', 'upvotes', 'has_upvoted',
            'comments', 'status_updates', 'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'reporter', 'upvotes', 'created_at', 'updated_at',
            'ai_category', 'ai_confidence', 'ai_description', 'ai_priority'
        ]

    def get_image_url(self, obj):
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
        return None

    def get_image_after_url(self, obj):
        if obj.image_after:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image_after.url)
        return None

    def get_has_upvoted(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return ReportUpvote.objects.filter(report=obj, user=request.user).exists()
        return False


# ==========================
# CREATE SERIALIZER
# ==========================
class ReportCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Report
        fields = [
            'title', 'description', 'category',
            'latitude', 'longitude',
            'address', 'ward_number', 'city',
            'image'
        ]


# ==========================
# UPDATE SERIALIZER (ADMIN)
# ==========================
class ReportUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Report
        fields = [
            'status', 'priority',
            'admin_notes', 'assigned_to',
            'image_after'
        ]


# ==========================
# STATS SERIALIZER
# ==========================
class ReportStatsSerializer(serializers.Serializer):
    total = serializers.IntegerField()
    pending = serializers.IntegerField()
    in_progress = serializers.IntegerField()
    resolved = serializers.IntegerField()
    rejected = serializers.IntegerField()
    by_category = serializers.DictField()
    by_ward = serializers.DictField()
    resolution_rate = serializers.FloatField()
