# from rest_framework import status, generics, filters
# from rest_framework.decorators import api_view, permission_classes, parser_classes
# from rest_framework.permissions import IsAuthenticated, AllowAny
# from rest_framework.response import Response
# from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
# from django.db.models import Count, Q
# from django.utils import timezone
# from .models import Report, ReportComment, StatusUpdate, ReportUpvote
# from .serializers import (ReportSerializer, ReportCreateSerializer,
#                            ReportUpdateSerializer, ReportCommentSerializer)
# from ai_service.classifier import classify_report
# import django.contrib.auth


# User = django.contrib.auth.get_user_model()


# @api_view(['GET', 'POST'])
# @permission_classes([IsAuthenticated])
# @parser_classes([MultiPartParser, FormParser, JSONParser])
# def reports_list_create(request):
#     if request.method == 'GET':
#         queryset = Report.objects.select_related('reporter', 'assigned_to').prefetch_related('comments', 'status_updates')

#         # Filters
#         status_filter = request.query_params.get('status')
#         category = request.query_params.get('category')
#         priority = request.query_params.get('priority')
#         ward = request.query_params.get('ward')
#         my_reports = request.query_params.get('my_reports')
#         search = request.query_params.get('search')

#         if status_filter:
#             queryset = queryset.filter(status=status_filter)
#         if category:
#             queryset = queryset.filter(category=category)
#         if priority:
#             queryset = queryset.filter(priority=priority)
#         if ward:
#             queryset = queryset.filter(ward_number=ward)
#         if my_reports == 'true':
#             queryset = queryset.filter(reporter=request.user)
#         if search:
#             queryset = queryset.filter(
#                 Q(title__icontains=search) | Q(description__icontains=search) | Q(address__icontains=search)
#             )

#         serializer = ReportSerializer(queryset, many=True, context={'request': request})
#         return Response(serializer.data)

#     elif request.method == 'POST':
#         serializer = ReportCreateSerializer(data=request.data)
#         if serializer.is_valid():
#             report = serializer.save(reporter=request.user)

#             # AI Classification
#             try:
#                 ai_result = classify_report(
#                     title=report.title,
#                     description=report.description,
#                     category=report.category
#                 )
#                 report.ai_category = ai_result.get('category', '')
#                 report.ai_confidence = ai_result.get('confidence', 0.0)
#                 report.ai_description = ai_result.get('description', '')
#                 report.ai_priority = ai_result.get('priority', '')
#                 report.save()
#             except Exception as e:
#                 print(f"AI classification failed: {e}")

#             # Update user stats
#             request.user.total_reports += 1
#             request.user.eco_points += 10
#             request.user.save()

#             return Response(ReportSerializer(report, context={'request': request}).data,
#                             status=status.HTTP_201_CREATED)
#         return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# @api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
# @permission_classes([IsAuthenticated])
# @parser_classes([MultiPartParser, FormParser, JSONParser])
# def report_detail(request, pk):
#     try:
#         report = Report.objects.get(pk=pk)
#     except Report.DoesNotExist:
#         return Response({'error': 'Report not found'}, status=status.HTTP_404_NOT_FOUND)

#     if request.method == 'GET':
#         serializer = ReportSerializer(report, context={'request': request})
#         return Response(serializer.data)

#     elif request.method in ['PUT', 'PATCH']:
#         is_admin = request.user.role in ['admin', 'authority']
#         is_owner = report.reporter == request.user

#         if not (is_admin or is_owner):
#             return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)

#         if is_admin:
#             old_status = report.status
#             serializer = ReportUpdateSerializer(report, data=request.data, partial=True)
#             if serializer.is_valid():
#                 updated = serializer.save()

#                 # Track status changes
#                 new_status = request.data.get('status')
#                 if new_status and new_status != old_status:
#                     StatusUpdate.objects.create(
#                         report=report,
#                         updated_by=request.user,
#                         old_status=old_status,
#                         new_status=new_status,
#                         note=request.data.get('admin_notes', '')
#                     )

#                     # Update resolved stats
#                     if new_status == 'resolved':
#                         report.resolved_at = timezone.now()
#                         report.save()
#                         reporter = report.reporter
#                         reporter.resolved_reports += 1
#                         reporter.eco_points += 50
#                         reporter.save()

#                 return Response(ReportSerializer(updated, context={'request': request}).data)
#             return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

#     elif request.method == 'DELETE':
#         if report.reporter != request.user and request.user.role != 'admin':
#             return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
#         report.delete()
#         return Response(status=status.HTTP_204_NO_CONTENT)


# @api_view(['POST'])
# @permission_classes([IsAuthenticated])
# def upvote_report(request, pk):
#     try:
#         report = Report.objects.get(pk=pk)
#     except Report.DoesNotExist:
#         return Response({'error': 'Report not found'}, status=status.HTTP_404_NOT_FOUND)

#     upvote, created = ReportUpvote.objects.get_or_create(report=report, user=request.user)
#     if not created:
#         upvote.delete()
#         report.upvotes = max(0, report.upvotes - 1)
#         report.save()
#         return Response({'upvoted': False, 'upvotes': report.upvotes})

#     report.upvotes += 1
#     report.save()
#     return Response({'upvoted': True, 'upvotes': report.upvotes})


# @api_view(['POST'])
# @permission_classes([IsAuthenticated])
# def add_comment(request, pk):
#     try:
#         report = Report.objects.get(pk=pk)
#     except Report.DoesNotExist:
#         return Response({'error': 'Report not found'}, status=status.HTTP_404_NOT_FOUND)

#     serializer = ReportCommentSerializer(data=request.data)
#     if serializer.is_valid():
#         serializer.save(report=report, user=request.user)
#         return Response(serializer.data, status=status.HTTP_201_CREATED)
#     return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# @api_view(['GET'])
# @permission_classes([IsAuthenticated])
# def report_stats(request):
#     if request.user.role not in ['admin', 'authority']:
#         return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)

#     queryset = Report.objects.all()
#     total = queryset.count()
#     pending = queryset.filter(status='pending').count()
#     in_progress = queryset.filter(status='in_progress').count()
#     resolved = queryset.filter(status='resolved').count()
#     rejected = queryset.filter(status='rejected').count()

#     by_category = dict(queryset.values('category').annotate(count=Count('id')).values_list('category', 'count'))
#     by_ward = dict(queryset.values('ward_number').annotate(count=Count('id')).values_list('ward_number', 'count'))

#     resolution_rate = round((resolved / total * 100), 2) if total > 0 else 0

#     return Response({
#         'total': total,
#         'pending': pending,
#         'in_progress': in_progress,
#         'resolved': resolved,
#         'rejected': rejected,
#         'by_category': by_category,
#         'by_ward': by_ward,
#         'resolution_rate': resolution_rate,
#     })


# @api_view(['GET'])
# @permission_classes([AllowAny])
# def public_stats(request):
#     queryset = Report.objects.all()
#     return Response({
#         'total_reports': queryset.count(),
#         'resolved': queryset.filter(status='resolved').count(),
#         'cities_covered': queryset.values('city').distinct().count(),
#         'active_citizens': User.objects.filter(role='citizen').count(),
#     })


# from rest_framework import status, generics, filters
# from rest_framework.decorators import api_view, permission_classes, parser_classes
# from rest_framework.permissions import IsAuthenticated, AllowAny
# from rest_framework.response import Response
# from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
# from rest_framework.views import APIView

# from django.db.models import Count, Q
# from django.utils import timezone
# import django.contrib.auth

# from .models import Report, ReportComment, StatusUpdate, ReportUpvote
# from .serializers import (
#     ReportSerializer,
#     ReportCreateSerializer,
#     ReportUpdateSerializer,
#     ReportCommentSerializer
# )

# from ai_service.classifier import classify_report

# User = django.contrib.auth.get_user_model()


# # ==========================
# # CHAT VIEW (ADDED CLEANLY)
# # ==========================
# class ReportChatView(APIView):
#     permission_classes = [AllowAny]

#     def post(self, request):
#         message = request.data.get('message')

#         # Dummy AI response
#         ai_response = f"AI Response: {message}"

#         return Response({
#             "message": message,
#             "ai_response": ai_response
#         })


# # ==========================
# # REPORT LIST + CREATE
# # ==========================
# @api_view(['GET', 'POST'])
# @permission_classes([IsAuthenticated])
# @parser_classes([MultiPartParser, FormParser, JSONParser])
# def reports_list_create(request):
#     if request.method == 'GET':
#         queryset = Report.objects.select_related('reporter', 'assigned_to').prefetch_related('comments', 'status_updates')

#         status_filter = request.query_params.get('status')
#         category = request.query_params.get('category')
#         priority = request.query_params.get('priority')
#         ward = request.query_params.get('ward')
#         my_reports = request.query_params.get('my_reports')
#         search = request.query_params.get('search')

#         if status_filter:
#             queryset = queryset.filter(status=status_filter)
#         if category:
#             queryset = queryset.filter(category=category)
#         if priority:
#             queryset = queryset.filter(priority=priority)
#         if ward:
#             queryset = queryset.filter(ward_number=ward)
#         if my_reports == 'true':
#             queryset = queryset.filter(reporter=request.user)
#         if search:
#             queryset = queryset.filter(
#                 Q(title__icontains=search) |
#                 Q(description__icontains=search) |
#                 Q(address__icontains=search)
#             )

#         serializer = ReportSerializer(queryset, many=True, context={'request': request})
#         return Response(serializer.data)

#     elif request.method == 'POST':
#         serializer = ReportCreateSerializer(data=request.data)
#         if serializer.is_valid():
#             report = serializer.save(reporter=request.user)

#             try:
#                 ai_result = classify_report(
#                     title=report.title,
#                     description=report.description,
#                     category=report.category
#                 )
#                 report.ai_category = ai_result.get('category', '')
#                 report.ai_confidence = ai_result.get('confidence', 0.0)
#                 report.ai_description = ai_result.get('description', '')
#                 report.ai_priority = ai_result.get('priority', '')
#                 report.save()
#             except Exception as e:
#                 print(f"AI classification failed: {e}")

#             request.user.total_reports += 1
#             request.user.eco_points += 10
#             request.user.save()

#             return Response(
#                 ReportSerializer(report, context={'request': request}).data,
#                 status=status.HTTP_201_CREATED
#             )

#         return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# # ==========================
# # REPORT DETAIL
# # ==========================
# @api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
# @permission_classes([IsAuthenticated])
# @parser_classes([MultiPartParser, FormParser, JSONParser])
# def report_detail(request, pk):
#     try:
#         report = Report.objects.get(pk=pk)
#     except Report.DoesNotExist:
#         return Response({'error': 'Report not found'}, status=status.HTTP_404_NOT_FOUND)

#     if request.method == 'GET':
#         serializer = ReportSerializer(report, context={'request': request})
#         return Response(serializer.data)

#     elif request.method in ['PUT', 'PATCH']:
#         is_admin = request.user.role in ['admin', 'authority']
#         is_owner = report.reporter == request.user

#         if not (is_admin or is_owner):
#             return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)

#         if is_admin:
#             old_status = report.status
#             serializer = ReportUpdateSerializer(report, data=request.data, partial=True)

#             if serializer.is_valid():
#                 updated = serializer.save()

#                 new_status = request.data.get('status')
#                 if new_status and new_status != old_status:
#                     StatusUpdate.objects.create(
#                         report=report,
#                         updated_by=request.user,
#                         old_status=old_status,
#                         new_status=new_status,
#                         note=request.data.get('admin_notes', '')
#                     )

#                     if new_status == 'resolved':
#                         report.resolved_at = timezone.now()
#                         report.save()

#                         reporter = report.reporter
#                         reporter.resolved_reports += 1
#                         reporter.eco_points += 50
#                         reporter.save()

#                 return Response(ReportSerializer(updated, context={'request': request}).data)

#             return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

#     elif request.method == 'DELETE':
#         if report.reporter != request.user and request.user.role != 'admin':
#             return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)

#         report.delete()
#         return Response(status=status.HTTP_204_NO_CONTENT)


# # ==========================
# # UPVOTE
# # ==========================
# @api_view(['POST'])
# @permission_classes([IsAuthenticated])
# def upvote_report(request, pk):
#     try:
#         report = Report.objects.get(pk=pk)
#     except Report.DoesNotExist:
#         return Response({'error': 'Report not found'}, status=status.HTTP_404_NOT_FOUND)

#     upvote, created = ReportUpvote.objects.get_or_create(report=report, user=request.user)

#     if not created:
#         upvote.delete()
#         report.upvotes = max(0, report.upvotes - 1)
#         report.save()
#         return Response({'upvoted': False, 'upvotes': report.upvotes})

#     report.upvotes += 1
#     report.save()
#     return Response({'upvoted': True, 'upvotes': report.upvotes})


# # ==========================
# # COMMENT
# # ==========================
# @api_view(['POST'])
# @permission_classes([IsAuthenticated])
# def add_comment(request, pk):
#     try:
#         report = Report.objects.get(pk=pk)
#     except Report.DoesNotExist:
#         return Response({'error': 'Report not found'}, status=status.HTTP_404_NOT_FOUND)

#     serializer = ReportCommentSerializer(data=request.data)

#     if serializer.is_valid():
#         serializer.save(report=report, user=request.user)
#         return Response(serializer.data, status=status.HTTP_201_CREATED)

#     return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# # ==========================
# # STATS
# # ==========================
# @api_view(['GET'])
# @permission_classes([IsAuthenticated])
# def report_stats(request):
#     if request.user.role not in ['admin', 'authority']:
#         return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)

#     queryset = Report.objects.all()

#     total = queryset.count()
#     pending = queryset.filter(status='pending').count()
#     in_progress = queryset.filter(status='in_progress').count()
#     resolved = queryset.filter(status='resolved').count()
#     rejected = queryset.filter(status='rejected').count()

#     by_category = dict(queryset.values('category').annotate(count=Count('id')).values_list('category', 'count'))
#     by_ward = dict(queryset.values('ward_number').annotate(count=Count('id')).values_list('ward_number', 'count'))

#     resolution_rate = round((resolved / total * 100), 2) if total > 0 else 0

#     return Response({
#         'total': total,
#         'pending': pending,
#         'in_progress': in_progress,
#         'resolved': resolved,
#         'rejected': rejected,
#         'by_category': by_category,
#         'by_ward': by_ward,
#         'resolution_rate': resolution_rate,
#     })


# # ==========================
# # PUBLIC STATS
# # ==========================
# @api_view(['GET'])
# @permission_classes([AllowAny])
# def public_stats(request):
#     queryset = Report.objects.all()

#     return Response({
#         'total_reports': queryset.count(),
#         'resolved': queryset.filter(status='resolved').count(),
#         'cities_covered': queryset.values('city').distinct().count(),
#         'active_citizens': User.objects.filter(role='citizen').count(),
#     })
from rest_framework import status, generics, filters
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.views import APIView

from django.db.models import Count, Q
from django.utils import timezone
import django.contrib.auth

from .models import Report, ReportComment, StatusUpdate, ReportUpvote
from .serializers import (
    ReportSerializer,
    ReportCreateSerializer,
    ReportUpdateSerializer,
    ReportCommentSerializer
)

from ai_service.classifier import classify_report

User = django.contrib.auth.get_user_model()


# ==========================
# CHAT VIEW
# ==========================
class ReportChatView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        message = request.data.get('message')

        ai_response = f"AI Response: {message}"

        return Response({
            "message": message,
            "ai_response": ai_response
        })


# ==========================
# REPORT LIST + CREATE
# ==========================
@api_view(['GET', 'POST'])
@permission_classes([AllowAny])   # ✅ ONLY CHANGE DONE HERE
@parser_classes([MultiPartParser, FormParser, JSONParser])
def reports_list_create(request):
    if request.method == 'GET':
        queryset = Report.objects.select_related('reporter', 'assigned_to').prefetch_related('comments', 'status_updates')

        status_filter = request.query_params.get('status')
        category = request.query_params.get('category')
        priority = request.query_params.get('priority')
        ward = request.query_params.get('ward')
        my_reports = request.query_params.get('my_reports')
        search = request.query_params.get('search')

        if status_filter:
            queryset = queryset.filter(status=status_filter)
        if category:
            queryset = queryset.filter(category=category)
        if priority:
            queryset = queryset.filter(priority=priority)
        if ward:
            queryset = queryset.filter(ward_number=ward)
        if my_reports == 'true':
            queryset = queryset.filter(reporter=request.user)
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search) |
                Q(address__icontains=search)
            )

        serializer = ReportSerializer(queryset, many=True, context={'request': request})
        return Response(serializer.data)

    elif request.method == 'POST':
        serializer = ReportCreateSerializer(data=request.data)
        if serializer.is_valid():
            report = serializer.save(reporter=request.user)

            try:
                ai_result = classify_report(
                    title=report.title,
                    description=report.description,
                    category=report.category
                )
                report.ai_category = ai_result.get('category', '')
                report.ai_confidence = ai_result.get('confidence', 0.0)
                report.ai_description = ai_result.get('description', '')
                report.ai_priority = ai_result.get('priority', '')
                report.save()
            except Exception as e:
                print(f"AI classification failed: {e}")

            request.user.total_reports += 1
            request.user.eco_points += 10
            request.user.save()

            return Response(
                ReportSerializer(report, context={'request': request}).data,
                status=status.HTTP_201_CREATED
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ==========================
# REPORT DETAIL
# ==========================
@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def report_detail(request, pk):
    try:
        report = Report.objects.get(pk=pk)
    except Report.DoesNotExist:
        return Response({'error': 'Report not found'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        serializer = ReportSerializer(report, context={'request': request})
        return Response(serializer.data)

    elif request.method in ['PUT', 'PATCH']:
        is_admin = request.user.role in ['admin', 'authority']
        is_owner = report.reporter == request.user

        if not (is_admin or is_owner):
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)

        if is_admin:
            old_status = report.status
            serializer = ReportUpdateSerializer(report, data=request.data, partial=True)

            if serializer.is_valid():
                updated = serializer.save()

                new_status = request.data.get('status')
                if new_status and new_status != old_status:
                    StatusUpdate.objects.create(
                        report=report,
                        updated_by=request.user,
                        old_status=old_status,
                        new_status=new_status,
                        note=request.data.get('admin_notes', '')
                    )

                    if new_status == 'resolved':
                        report.resolved_at = timezone.now()
                        report.save()

                        reporter = report.reporter
                        reporter.resolved_reports += 1
                        reporter.eco_points += 50
                        reporter.save()

                return Response(ReportSerializer(updated, context={'request': request}).data)

            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        if report.reporter != request.user and request.user.role != 'admin':
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)

        report.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ==========================
# UPVOTE
# ==========================
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upvote_report(request, pk):
    try:
        report = Report.objects.get(pk=pk)
    except Report.DoesNotExist:
        return Response({'error': 'Report not found'}, status=status.HTTP_404_NOT_FOUND)

    upvote, created = ReportUpvote.objects.get_or_create(report=report, user=request.user)

    if not created:
        upvote.delete()
        report.upvotes = max(0, report.upvotes - 1)
        report.save()
        return Response({'upvoted': False, 'upvotes': report.upvotes})

    report.upvotes += 1
    report.save()
    return Response({'upvoted': True, 'upvotes': report.upvotes})


# ==========================
# COMMENT
# ==========================
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_comment(request, pk):
    try:
        report = Report.objects.get(pk=pk)
    except Report.DoesNotExist:
        return Response({'error': 'Report not found'}, status=status.HTTP_404_NOT_FOUND)

    serializer = ReportCommentSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save(report=report, user=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ==========================
# STATS
# ==========================
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def report_stats(request):
    if request.user.role not in ['admin', 'authority']:
        return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)

    queryset = Report.objects.all()

    total = queryset.count()
    pending = queryset.filter(status='pending').count()
    in_progress = queryset.filter(status='in_progress').count()
    resolved = queryset.filter(status='resolved').count()
    rejected = queryset.filter(status='rejected').count()

    by_category = dict(queryset.values('category').annotate(count=Count('id')).values_list('category', 'count'))
    by_ward = dict(queryset.values('ward_number').annotate(count=Count('id')).values_list('ward_number', 'count'))

    resolution_rate = round((resolved / total * 100), 2) if total > 0 else 0

    return Response({
        'total': total,
        'pending': pending,
        'in_progress': in_progress,
        'resolved': resolved,
        'rejected': rejected,
        'by_category': by_category,
        'by_ward': by_ward,
        'resolution_rate': resolution_rate,
    })


# ==========================
# PUBLIC STATS
# ==========================
@api_view(['GET'])
@permission_classes([AllowAny])
def public_stats(request):
    queryset = Report.objects.all()

    return Response({
        'total_reports': queryset.count(),
        'resolved': queryset.filter(status='resolved').count(),
        'cities_covered': queryset.values('city').distinct().count(),
        'active_citizens': User.objects.filter(role='citizen').count(),
    })