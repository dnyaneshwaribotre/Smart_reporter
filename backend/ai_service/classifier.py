"""
AI Classification Service for Swachhata
Uses Anthropic Claude API to intelligently classify civic issue reports.
Falls back to rule-based classification if API is unavailable.
"""
import json
import re
from django.conf import settings


def classify_report(title: str, description: str, category: str = '') -> dict:
    """
    Classify a civic report using AI.
    Returns a dict with category, confidence, description, priority.
    """
    # Try AI classification first
    if settings.AI_SERVICE_ENABLED and settings.ANTHROPIC_API_KEY != 'your-api-key-here':
        try:
            return _ai_classify(title, description, category)
        except Exception as e:
            print(f"AI classification error: {e}")

    # Fallback to rule-based
    return _rule_based_classify(title, description, category)


def _ai_classify(title: str, description: str, category: str) -> dict:
    """AI-powered classification using Anthropic Claude."""
    import anthropic

    client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)

    prompt = f"""You are an AI assistant for a civic issue reporting system (like Swachhata platform in India).
Analyze this civic complaint and provide classification.

Report Title: {title}
Description: {description}
User-selected Category: {category}

Respond ONLY with a valid JSON object (no markdown, no explanation) with these exact fields:
{{
  "category": "<one of: garbage, pothole, drainage, street_light, water_leakage, open_defecation, sewage, encroachment, other>",
  "confidence": <float 0.0-1.0>,
  "priority": "<one of: low, medium, high, urgent>",
  "description": "<2-3 sentence professional summary of the issue and recommended action>",
  "tags": ["<relevant tag 1>", "<relevant tag 2>"]
}}

Base priority on: urgent=health/safety risk, high=major inconvenience, medium=moderate issue, low=minor issue."""

    message = client.messages.create(
        model="claude-opus-4-5",
        max_tokens=500,
        messages=[{"role": "user", "content": prompt}]
    )

    text = message.content[0].text.strip()
    # Clean any markdown code blocks
    text = re.sub(r'```json\s*|\s*```', '', text).strip()
    result = json.loads(text)

    return {
        'category': result.get('category', category or 'other'),
        'confidence': float(result.get('confidence', 0.85)),
        'priority': result.get('priority', 'medium'),
        'description': result.get('description', ''),
        'tags': result.get('tags', []),
    }


def _rule_based_classify(title: str, description: str, category: str) -> dict:
    """Fallback rule-based classification."""
    text = f"{title} {description}".lower()

    # Category detection
    category_rules = {
        'garbage': ['garbage', 'trash', 'waste', 'dump', 'litter', 'rubbish', 'kachra'],
        'pothole': ['pothole', 'road', 'crater', 'damage', 'broken road', 'highway'],
        'drainage': ['drain', 'drainage', 'flood', 'waterlog', 'stagnant', 'nala'],
        'street_light': ['light', 'lamp', 'dark', 'street light', 'electricity', 'bulb'],
        'water_leakage': ['water leak', 'pipe leak', 'burst pipe', 'leakage', 'water waste'],
        'open_defecation': ['defecation', 'toilet', 'open space', 'latrine', 'sanitation'],
        'sewage': ['sewage', 'sewer', 'manhole', 'overflow', 'stench', 'smell'],
        'encroachment': ['encroach', 'illegal', 'footpath', 'parking', 'occupy'],
    }

    detected_category = category or 'other'
    max_score = 0

    for cat, keywords in category_rules.items():
        score = sum(1 for kw in keywords if kw in text)
        if score > max_score:
            max_score = score
            detected_category = cat

    # Priority detection
    urgent_words = ['urgent', 'emergency', 'danger', 'hazard', 'accident', 'injury']
    high_words = ['major', 'serious', 'severe', 'large', 'multiple', 'many']
    low_words = ['minor', 'small', 'little', 'slight']

    if any(w in text for w in urgent_words):
        priority = 'urgent'
    elif any(w in text for w in high_words):
        priority = 'high'
    elif any(w in text for w in low_words):
        priority = 'low'
    else:
        priority = 'medium'

    category_descriptions = {
        'garbage': 'Garbage/waste management issue detected. Requires immediate collection and disposal.',
        'pothole': 'Road infrastructure damage detected. Road repair and maintenance required.',
        'drainage': 'Drainage blockage or flooding issue. Drain cleaning and maintenance needed.',
        'street_light': 'Street lighting failure detected. Electrical inspection and repair needed.',
        'water_leakage': 'Water pipeline leakage detected. Pipe repair required to prevent water waste.',
        'sewage': 'Sewage overflow or blockage detected. Immediate sewage system maintenance required.',
        'encroachment': 'Illegal encroachment on public space. Legal action and clearance needed.',
        'other': 'Civic issue reported. Requires inspection and appropriate action by authorities.',
    }

    return {
        'category': detected_category,
        'confidence': 0.7 if max_score > 0 else 0.5,
        'priority': priority,
        'description': category_descriptions.get(detected_category, category_descriptions['other']),
        'tags': [detected_category, priority],
    }
