from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from .classifier import classify_report


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def classify_view(request):
    """Endpoint to classify a report before submission."""
    title = request.data.get('title', '')
    description = request.data.get('description', '')
    category = request.data.get('category', '')

    if not title and not description:
        return Response({'error': 'Title or description required'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        result = classify_report(title=title, description=description, category=category)
        return Response(result)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def ai_status(request):
    """Check if AI service is available."""
    from django.conf import settings
    return Response({
        'enabled': settings.AI_SERVICE_ENABLED,
        'model': 'claude-opus-4-5',
        'features': ['auto_classification', 'priority_detection', 'description_generation']
    })
