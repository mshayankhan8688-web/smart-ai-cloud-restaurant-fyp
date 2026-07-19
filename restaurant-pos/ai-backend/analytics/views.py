from django.http import JsonResponse
from django.views.decorators.http import require_http_methods

from analytics.auth import jwt_required, parse_json_body
from analytics.seed_data import get_store
from analytics.services.forecast import generate_sales_forecast
from analytics.services.waste_revenue import generate_waste_revenue_analysis
from analytics.services.sentiment import generate_sentiment_report
from analytics.services.chat import process_chat


@jwt_required
@require_http_methods(['GET'])
def forecast_view(request):
    horizon = min(14, max(3, int(request.GET.get('days', 7))))
    store = get_store()
    result = generate_sales_forecast(store['sales'], horizon)
    return JsonResponse(result)


@jwt_required
@require_http_methods(['GET'])
def waste_revenue_view(request):
    period = 'month' if request.GET.get('period') == 'month' else 'week'
    result = generate_waste_revenue_analysis(get_store(), period)
    return JsonResponse(result)


@jwt_required
@require_http_methods(['GET'])
def sentiment_view(request):
    period = 'month' if request.GET.get('period') == 'month' else 'week'
    store = get_store()
    result = generate_sentiment_report(store['feedback'], period)
    return JsonResponse(result)


@jwt_required
@require_http_methods(['POST'])
def chat_view(request):
    body = parse_json_body(request)
    message = (body.get('message') or '').strip()
    if not message:
        return JsonResponse({'error': 'Message is required'}, status=400)
    user = getattr(request, 'user', {}) or {}
    role = user.get('role', 'staff')
    history = body.get('history') or []
    if not isinstance(history, list):
        history = []
    return JsonResponse(process_chat(message, role, history))


@require_http_methods(['GET'])
def home_view(request):
    return JsonResponse({
        'service': 'Savory AI Backend',
        'engine': 'Django + Pandas + Google AI Studio',
        'status': 'running',
        'frontend': 'http://localhost:3000',
        'health': '/api/health',
        'note': 'Open the website at http://localhost:3000 — this port is for AI APIs only.',
    })


@require_http_methods(['GET'])
def health_view(request):
    return JsonResponse({
        'status': 'ok',
        'engine': 'Django + Pandas + Google AI Studio',
        'service': 'Savory AI Backend',
    })
