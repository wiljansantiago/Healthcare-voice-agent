// Browser Web Speech API STT provider.
//
// Implements the shared STT provider interface:
//   { start({ onResult, onError }), stop(), pause(), resume() }
//
// This is the original continuous speech-recognition path, extracted behind the
// provider interface. Recognition runs continuously and emits each final
// utterance via onResult.
export function createBrowserStt() {
  let recognition = null;
  let active = false; // user wants to listen (between connect/disconnect)
  let paused = false; // temporarily suspended (e.g. while the assistant speaks)
  let callbacks = {};

  function build() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      throw new Error("SpeechRecognition is not supported in this browser.");
    }
    const r = new SpeechRecognition();
    r.continuous = true;
    r.interimResults = false;
    r.lang = "en-US";

    r.onresult = (e) => {
      const idx = e.resultIndex;
      const transcript = e.results[idx][0].transcript;
      callbacks.onResult?.(transcript);
    };
    // Auto-restart while the user is still listening and we're not paused.
    r.onend = () => {
      if (active && !paused) {
        try {
          r.start();
        } catch {
          /* already started */
        }
      }
    };
    r.onerror = (e) => callbacks.onError?.(e.error);
    return r;
  }

  function start(cbs = {}) {
    callbacks = cbs;
    active = true;
    paused = false;
    if (!recognition) recognition = build();
    try {
      recognition.start();
    } catch {
      /* already started */
    }
  }

  function pause() {
    paused = true;
    if (recognition) {
      try {
        recognition.stop();
      } catch {
        /* not running */
      }
    }
  }

  function resume() {
    paused = false;
    if (active && recognition) {
      try {
        recognition.start();
      } catch {
        /* already started */
      }
    }
  }

  function stop() {
    active = false;
    paused = false;
    if (recognition) {
      try {
        recognition.stop();
      } catch {
        /* not running */
      }
    }
  }

  return { start, stop, pause, resume };
}
