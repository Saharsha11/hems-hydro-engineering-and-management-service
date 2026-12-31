import json
import logging
import urllib.error
import urllib.request

from django.conf import settings

logger = logging.getLogger(__name__)


def trigger_frontend_revalidation(*, tags=None, paths=None):
    """Notify the Next.js frontend to invalidate cached tags/paths immediately."""
    frontend_url = getattr(settings, 'FRONTEND_URL', '').rstrip('/')
    secret = getattr(settings, 'REVALIDATE_SECRET', '')
    if not frontend_url or not secret:
        return False

    endpoint = f'{frontend_url}/api/revalidate'
    payload = json.dumps({'tags': list(tags or []), 'paths': list(paths or [])}).encode('utf-8')
    req = urllib.request.Request(
        endpoint,
        data=payload,
        headers={
            'Content-Type': 'application/json',
            'x-revalidate-secret': secret,
        },
        method='POST',
    )

    try:
        with urllib.request.urlopen(req, timeout=2.5) as resp:
            return 200 <= resp.status < 300
    except (urllib.error.URLError, TimeoutError, OSError) as exc:
        logger.debug('Frontend revalidation request skipped/failed: %s', exc)
        return False
