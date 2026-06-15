// TTS provider selection.
//
// Exposes a single `tts` object with a provider-agnostic interface:
//   tts.speak(text, { onStart, onEnd })
//   tts.cancel()
//
// The active provider is chosen with VITE_TTS_PROVIDER ("sixtydb" | "browser").
// 60db is the default; the browser Web Speech API is the fallback.
import { createBrowserTts } from "./browserTts";
import { createSixtyDbTts } from "./sixtydbTts";

const PROVIDERS = {
  browser: createBrowserTts,
  sixtydb: createSixtyDbTts,
};

export const providerName = (
  import.meta.env.VITE_TTS_PROVIDER || "sixtydb"
).toLowerCase();

const factory = PROVIDERS[providerName] || PROVIDERS.sixtydb;

if (!PROVIDERS[providerName]) {
  console.warn(
    `Unknown VITE_TTS_PROVIDER "${providerName}", falling back to "sixtydb".`
  );
}

const tts = factory();

export default tts;
