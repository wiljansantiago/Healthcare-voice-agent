"""Lightweight text normalization for symptom matching.

``preprocess_text`` cleans a raw patient phrase before it is embedded and matched
against the known clinical terms in ``queries.index`` (see the ``/normalize``
endpoint in ``main.py``). It is intentionally dependency-free (stdlib only):
lowercases, strips punctuation, and collapses whitespace.
"""

import re

_PUNCTUATION = re.compile(r"[^a-z0-9\s]")
_WHITESPACE = re.compile(r"\s+")


def preprocess_text(text):
    """Return a normalized, lowercased version of ``text``.

    Returns an empty string for falsy/blank input so callers can skip it.
    """
    if not text:
        return ""

    text = text.lower().strip()
    text = _PUNCTUATION.sub(" ", text)
    text = _WHITESPACE.sub(" ", text).strip()
    return text
