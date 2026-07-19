from __future__ import annotations

import json
from functools import wraps

import jwt
from django.conf import settings
from django.http import JsonResponse, HttpRequest


def jwt_required(view_func):
    @wraps(view_func)
    def wrapper(request: HttpRequest, *args, **kwargs):
        header = request.headers.get('Authorization', '')
        if not header.startswith('Bearer '):
            return JsonResponse({'error': 'Authentication required'}, status=401)
        token = header[7:]
        try:
            payload = jwt.decode(token, settings.JWT_SECRET, algorithms=['HS256'])
            request.user = payload  # type: ignore[attr-defined]
        except jwt.PyJWTError:
            return JsonResponse({'error': 'Invalid or expired token'}, status=401)
        return view_func(request, *args, **kwargs)

    return wrapper


def parse_json_body(request: HttpRequest) -> dict:
    try:
        return json.loads(request.body.decode('utf-8') or '{}')
    except json.JSONDecodeError:
        return {}
