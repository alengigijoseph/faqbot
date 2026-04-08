import json
from typing import Any
from urllib import error, request

from config import settings


def _build_url(model: str, method: str) -> str:
    return f"{settings.gemini_api_root}/models/{model}:{method}"


def _extract_error_message(raw_body: str) -> str:
    try:
        payload = json.loads(raw_body)
    except json.JSONDecodeError:
        return raw_body.strip() or "Unknown Gemini API error"

    return (
        payload.get("error", {}).get("message")
        or payload.get("message")
        or raw_body.strip()
        or "Unknown Gemini API error"
    )


def post_json(model: str, method: str, payload: dict[str, Any]) -> dict[str, Any]:
    body = json.dumps(payload).encode("utf-8")
    req = request.Request(
        _build_url(model, method),
        data=body,
        method="POST",
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": settings.gemini_api_key,
        },
    )

    try:
        with request.urlopen(req, timeout=settings.request_timeout_seconds) as response:
            return json.loads(response.read().decode("utf-8"))
    except error.HTTPError as exc:
        raw_body = exc.read().decode("utf-8", errors="replace")
        detail = _extract_error_message(raw_body)
        raise RuntimeError(f"Gemini API request failed with {exc.code}: {detail}") from exc
    except error.URLError as exc:
        raise RuntimeError(f"Gemini API connection failed: {exc.reason}") from exc
