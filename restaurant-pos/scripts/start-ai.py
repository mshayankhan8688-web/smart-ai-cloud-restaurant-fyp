#!/usr/bin/env python3
"""Start Django AI server if dependencies are installed."""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main() -> int:
    try:
        import django  # noqa: F401
    except ImportError:
        print('[ai] Django not installed. Run: npm run ai:install')
        print('[ai] Skipping AI server — Reports AI features need port 8000.')
        return 0

    ai_dir = ROOT / 'ai-backend'
    print('[ai] Applying Django migrations...')
    subprocess.call([sys.executable, 'manage.py', 'migrate', '--run-syncdb'], cwd=ai_dir)
    print('[ai] Starting Django + Pandas AI server at http://localhost:8000')
    return subprocess.call([sys.executable, 'manage.py', 'runserver', '8000'], cwd=ai_dir)


if __name__ == '__main__':
    raise SystemExit(main())
