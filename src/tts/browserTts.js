// Browser Web Speech API TTS provider.
//
// This is the original speech synthesis path, extracted behind the shared TTS
// provider interface: { speak(text, { onStart, onEnd }), cancel() }.
export function createBrowserTts() {
  function speak(text, { onStart, onEnd } = {}) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.volume = 1;
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.lang = "en-GB";

    utterance.onstart = () => onStart?.();
    // Always signal completion so callers can resume listening, even on error.
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();

    window.speechSynthesis.speak(utterance);
  }

  function cancel() {
    window.speechSynthesis.cancel();
  }

  return { speak, cancel };
}
