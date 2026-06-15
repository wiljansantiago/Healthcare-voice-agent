"""Clinical symptom term store + FAISS similarity index.

Builds, at import time, the three objects the ``/normalize`` endpoint in
``main.py`` consumes via ``from queries import *``:

* ``terms``  - the list of known clinical symptom names (from the ``symptoms`` table)
* ``model``  - a SentenceTransformer used to embed both terms and patient phrases
* ``index``  - a FAISS L2 index over the term embeddings, aligned with ``terms``

``/normalize`` encodes a cleaned phrase, searches ``index`` for the nearest term,
and uses ``terms[match_idx]`` as the match. Loading is defensive: if the database
is unreachable or the ``symptoms`` table is empty, ``terms`` is left empty and the
index has no vectors (so importing the module never breaks app startup).
"""

import logging

import faiss
import numpy as np
from sentence_transformers import SentenceTransformer

from db import get_db_connection

logger = logging.getLogger(__name__)

# Only export what the ``/normalize`` endpoint relies on, so ``import *`` does not
# leak helpers/dependencies into the importing module's namespace.
__all__ = ["model", "index", "terms"]

# 384-dim, matches the FAISS index dimensionality below.
EMBEDDING_MODEL_NAME = "all-MiniLM-L6-v2"


def _load_symptom_terms():
    """Fetch known clinical symptom names from the ``symptoms`` table."""
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        try:
            cur.execute("SELECT name FROM symptoms ORDER BY id;")
            rows = cur.fetchall()
        finally:
            cur.close()
            conn.close()
        return [row[0] for row in rows if row[0]]
    except Exception as exc:  # noqa: BLE001 - keep import resilient to DB issues
        logger.warning("Could not load symptom terms from the database: %s", exc)
        return []


model = SentenceTransformer(EMBEDDING_MODEL_NAME)

terms = _load_symptom_terms()

index = faiss.IndexFlatL2(model.get_sentence_embedding_dimension())
if terms:
    embeddings = model.encode(terms)
    index.add(np.asarray(embeddings, dtype="float32"))
    logger.info("Loaded %d symptom terms into the FAISS index.", len(terms))
else:
    logger.warning(
        "No symptom terms available; /normalize will not return any matches "
        "until the 'symptoms' table is populated."
    )
