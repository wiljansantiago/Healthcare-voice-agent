// STT provider selection.
//
// Exposes a single `stt` object with a provider-agnostic interface:
//   stt.start({ onResult, onError })  // begin listening
//   stt.pause() / stt.resume()        // suspend while the assistant speaks
//   stt.stop()                        // stop listening
//
// The active provider is chosen with VITE_STT_PROVIDER ("browser" | "sixtydb").
// The browser Web Speech API is the default (real-time, no key required); set
// VITE_STT_PROVIDER=sixtydb to transcribe via the backend /stt proxy (60db).
import { createBrowserStt } from "./browserStt";
import { createSixtyDbStt } from "./sixtydbStt";

const PROVIDERS = {
  browser: createBrowserStt,
  sixtydb: createSixtyDbStt,
};

export const providerName = (
  import.meta.env.VITE_STT_PROVIDER || "browser"
).toLowerCase();

const factory = PROVIDERS[providerName] || PROVIDERS.browser;

if (!PROVIDERS[providerName]) {
  console.warn(
    `Unknown VITE_STT_PROVIDER "${providerName}", falling back to "browser".`
  );
}

const stt = factory();

export default stt;
