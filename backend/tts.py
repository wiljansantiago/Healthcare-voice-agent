"""Server-side TTS provider abstraction.

Currently wraps the 60db simple-HTTP synthesize endpoint. The 60db API key is
read from config and never leaves the backend, so the frontend can request audio
without holding any credentials. Additional providers (e.g. streaming/websocket)
can expose the same ``synthesize_speech`` contract and be selected here later.
"""

import requests

from config import Config

# 60db caps a single synthesize request at 5000 characters.
MAX_TEXT_LENGTH = 5000


class TTSConfigError(RuntimeError):
    """Raised when the TTS provider is not configured (e.g. missing API key)."""


class TTSProviderError(RuntimeError):
    """Raised when the upstream TTS provider fails or returns unusable data."""


def synthesize_speech(text, voice_id=None, speed=None, output_format=None):
    """Synthesize ``text`` to speech via 60db and return the audio payload.

    Returns a dict with ``audio_base64`` plus 60db metadata (``output_format``,
    ``sample_rate``, ``duration_seconds``, ``encoding``).
    """
    if not Config.SIXTYDB_API_KEY:
        raise TTSConfigError(
            "SIXTYDB_API_KEY is not configured on the backend."
        )

    fmt = output_format or Config.SIXTYDB_OUTPUT_FORMAT
    payload = {"text": text, "output_format": fmt}

    voice = voice_id or Config.SIXTYDB_VOICE_ID
    if voice:
        payload["voice_id"] = voice
    if speed is not None:
        payload["speed"] = speed

    base_url = Config.SIXTYDB_BASE_URL or "https://api.60db.ai"
    url = f"{base_url.rstrip('/')}/tts-synthesize"
    headers = {
        "Authorization": f"Bearer {Config.SIXTYDB_API_KEY}",
        "Content-Type": "application/json",
    }

    try:
        resp = requests.post(url, json=payload, headers=headers, timeout=30)
    except requests.RequestException as exc:
        raise TTSProviderError(f"Failed to reach 60db TTS: {exc}") from exc

    if resp.status_code != 200:
        raise TTSProviderError(
            f"60db TTS returned HTTP {resp.status_code}: {resp.text}"
        )

    try:
        data = resp.json()
    except ValueError as exc:
        raise TTSProviderError("60db TTS returned a non-JSON response.") from exc

    if not data.get("audio_base64"):
        raise TTSProviderError(
            f"60db TTS response missing audio: {data.get('message') or data}"
        )

    return {
        "audio_base64": data["audio_base64"],
        "output_format": data.get("output_format", fmt),
        "sample_rate": data.get("sample_rate"),
        "duration_seconds": data.get("duration_seconds"),
        "encoding": data.get("encoding"),
    }
