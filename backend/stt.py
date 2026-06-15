"""Server-side STT provider abstraction.

Wraps the 60db ``POST /stt`` transcription endpoint. Like ``tts.py``, the 60db
API key is read from config and never leaves the backend, so the frontend can
upload recorded audio without holding any credentials. Audio is forwarded to
60db as ``multipart/form-data`` (field name ``file``) and the transcript is
returned to the caller.

See: https://docs.60db.ai/api-reference/stt/speech-to-text
"""

import requests

from config import Config

# 60db caps a single upload at 10 MB / 1 hour of audio.
MAX_AUDIO_BYTES = 10 * 1024 * 1024


class STTConfigError(RuntimeError):
    """Raised when the STT provider is not configured (e.g. missing API key)."""


class STTProviderError(RuntimeError):
    """Raised when the upstream STT provider fails or returns unusable data."""


def transcribe_speech(audio_bytes, filename="audio.webm",
                      content_type="audio/webm", language=None):
    """Transcribe ``audio_bytes`` to text via 60db and return the result.

    Returns a dict with ``text`` plus 60db metadata (``language``,
    ``language_name``, ``duration_sec``).
    """
    if not Config.SIXTYDB_API_KEY:
        raise STTConfigError(
            "SIXTYDB_API_KEY is not configured on the backend."
        )

    base_url = Config.SIXTYDB_BASE_URL or "https://api.60db.ai"
    url = f"{base_url.rstrip('/')}/stt"
    headers = {"Authorization": f"Bearer {Config.SIXTYDB_API_KEY}"}
    files = {"file": (filename, audio_bytes, content_type)}
    data = {"language": language or Config.SIXTYDB_STT_LANGUAGE}

    try:
        resp = requests.post(url, headers=headers, files=files, data=data, timeout=60)
    except requests.RequestException as exc:
        raise STTProviderError(f"Failed to reach 60db STT: {exc}") from exc

    if resp.status_code != 200:
        raise STTProviderError(
            f"60db STT returned HTTP {resp.status_code}: {resp.text}"
        )

    try:
        result = resp.json()
    except ValueError as exc:
        raise STTProviderError("60db STT returned a non-JSON response.") from exc

    return {
        "text": result.get("text", ""),
        "language": result.get("language"),
        "language_name": result.get("language_name"),
        "duration_sec": result.get("duration_sec"),
    }
