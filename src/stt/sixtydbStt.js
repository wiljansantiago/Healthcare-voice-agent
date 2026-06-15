// 60db STT provider.
//
// Implements the shared STT provider interface:
//   { start({ onResult, onError }), stop(), pause(), resume() }
//
// 60db's REST transcription endpoint is batch (upload a clip -> get a
// transcript), so to support a back-and-forth conversation we segment the mic
// into utterances using a lightweight Web Audio energy-based VAD: when the mic
// goes quiet for SILENCE_MS after speech, the current clip is sent to the
// FastAPI `/stt` proxy (which holds the 60db API key) and the transcript is
// emitted via onResult. Recording then resumes for the next utterance.
import RecordRTC from "recordrtc";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

// Tunables for the voice-activity detector.
const SPEECH_RMS = 0.015; // RMS above this counts as speech
const SILENCE_MS = 1200; // trailing silence that ends an utterance
const MIN_UTTERANCE_MS = 300; // ignore blips shorter than this

export function createSixtyDbStt() {
  let stream = null;
  let audioCtx = null;
  let analyser = null;
  let source = null;
  let recorder = null;
  let rafId = null;

  let active = false;
  let paused = false;
  let callbacks = {};

  let speaking = false;
  let speechStart = 0;
  let silenceStart = 0;

  async function start(cbs = {}) {
    callbacks = cbs;
    active = true;
    paused = false;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      callbacks.onError?.(err?.message || "Microphone access denied.");
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioCtx();
    source = audioCtx.createMediaStreamSource(stream);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(analyser);

    monitor();
  }

  function monitor() {
    const buffer = new Float32Array(analyser.fftSize);

    const tick = () => {
      if (!active) return;
      rafId = requestAnimationFrame(tick);
      if (paused) return;

      analyser.getFloatTimeDomainData(buffer);
      let sum = 0;
      for (let i = 0; i < buffer.length; i++) sum += buffer[i] * buffer[i];
      const rms = Math.sqrt(sum / buffer.length);
      const now = performance.now();

      if (rms > SPEECH_RMS) {
        if (!speaking) {
          speaking = true;
          speechStart = now;
          startRecording();
        }
        silenceStart = 0;
      } else if (speaking) {
        if (!silenceStart) {
          silenceStart = now;
        } else if (now - silenceStart > SILENCE_MS) {
          const longEnough = now - speechStart > MIN_UTTERANCE_MS;
          speaking = false;
          silenceStart = 0;
          finishRecording(longEnough);
        }
      }
    };

    tick();
  }

  function startRecording() {
    if (!stream) return;
    recorder = new RecordRTC(stream, {
      type: "audio",
      mimeType: "audio/webm",
      recorderType: RecordRTC.MediaStreamRecorder,
    });
    recorder.startRecording();
  }

  // Stop the current clip; when `transcribe` is true, send it to the backend.
  function finishRecording(transcribe) {
    const rec = recorder;
    recorder = null;
    if (!rec) return;
    rec.stopRecording(async () => {
      const blob = rec.getBlob();
      rec.destroy?.();
      if (transcribe && active && !paused) {
        await sendForTranscription(blob);
      }
    });
  }

  async function sendForTranscription(blob) {
    try {
      if (!BACKEND_URL) {
        throw new Error(
          "VITE_BACKEND_URL is not set; cannot reach the /stt backend proxy."
        );
      }
      const form = new FormData();
      form.append("file", blob, "utterance.webm");

      const res = await fetch(`${BACKEND_URL}/stt`, {
        method: "POST",
        body: form,
      });
      if (!res.ok) {
        const detail = await res.text();
        throw new Error(`STT request failed (${res.status}): ${detail}`);
      }

      const data = await res.json();
      const text = (data.text || "").trim();
      if (text) callbacks.onResult?.(text);
    } catch (err) {
      console.error("60db STT error:", err);
      callbacks.onError?.(err?.message || "Transcription failed.");
    }
  }

  function pause() {
    paused = true;
    // Drop any in-progress clip so the assistant's own speech isn't transcribed.
    speaking = false;
    silenceStart = 0;
    if (recorder) finishRecording(false);
  }

  function resume() {
    paused = false;
  }

  function stop() {
    active = false;
    paused = false;
    speaking = false;
    silenceStart = 0;
    if (rafId) cancelAnimationFrame(rafId);
    if (recorder) finishRecording(false);
    if (source) source.disconnect();
    if (audioCtx) audioCtx.close();
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = audioCtx = analyser = source = rafId = null;
  }

  return { start, stop, pause, resume };
}
