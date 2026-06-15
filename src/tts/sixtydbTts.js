// 60db TTS provider.
//
// Implements the shared TTS provider interface:
//   { speak(text, { onStart, onEnd }), cancel() }
//
// Audio is synthesized by the FastAPI backend `/tts` proxy (which holds the
// 60db API key) and returned as base64. We play it via an HTMLAudioElement.
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

const FORMAT_MIME = {
  mp3: "audio/mpeg",
  wav: "audio/wav",
  ogg: "audio/ogg",
  flac: "audio/flac",
};

export function createSixtyDbTts() {
  let currentAudio = null;

  function cancel() {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.src = "";
      currentAudio = null;
    }
  }

  async function speak(text, { onStart, onEnd } = {}) {
    // Guard so the listener-resume callback fires exactly once.
    let ended = false;
    const finish = () => {
      if (!ended) {
        ended = true;
        onEnd?.();
      }
    };

    cancel();

    try {
      if (!BACKEND_URL) {
        throw new Error(
          "VITE_BACKEND_URL is not set; cannot reach the /tts backend proxy."
        );
      }

      const res = await fetch(`${BACKEND_URL}/tts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      if (!res.ok) {
        const detail = await res.text();
        throw new Error(`TTS request failed (${res.status}): ${detail}`);
      }

      const data = await res.json();
      if (!data.audio_base64) {
        throw new Error("TTS response did not include audio.");
      }

      const mime = FORMAT_MIME[data.output_format] || FORMAT_MIME.mp3;
      const audio = new Audio(`data:${mime};base64,${data.audio_base64}`);
      currentAudio = audio;

      audio.onplay = () => onStart?.();
      audio.onended = () => {
        currentAudio = null;
        finish();
      };
      audio.onerror = () => {
        currentAudio = null;
        finish();
      };

      await audio.play();
    } catch (err) {
      console.error("60db TTS error:", err);
      currentAudio = null;
      finish();
    }
  }

  return { speak, cancel };
}
