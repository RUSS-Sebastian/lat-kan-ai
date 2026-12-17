/**
 * Reliable Bilingual Tap-to-Speak Audio Service (Burmese + English).
 *
 * WHY THIS HYBRID DESIGN MATTERS:
 * - English ('en') speech works natively in nearly every browser via Web Speech Synthesis.
 * - Burmese ('my-MM') voices are frequently NOT installed on Windows laptops or Android phones,
 *   so browser-only speechSynthesis often fails silently in Burmese!
 * - Therefore, for Burmese ('my') we play lightweight pre-bundled local MP3 clips
 *   (`/audio/my/<clipId>.mp3`) that work 100% offline on every device, with automatic
 *   fallback to browser speechSynthesis ('my-MM') if a clip is unavailable.
 */

let activeAudio = null;

export function stopSpeaking() {
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Ignore audio pause errors
    }
    activeAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors
    }
  }
}

function speakWithBrowserTts(text, lang) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'my' ? 'my-MM' : 'en-US';
    utterance.rate = lang === 'my' ? 0.92 : 0.95;

    const voices = window.speechSynthesis.getVoices?.() || [];
    const targetPrefix = lang === 'my' ? 'my' : 'en';
    const matchedVoice = voices.find((v) =>
      v.lang?.toLowerCase().startsWith(targetPrefix)
    );
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }
    window.speechSynthesis.speak(utterance);
  } catch {
    // Silent-safe fallback if browser blocks speech
  }
}

/**
 * Pronounces a category or item immediately on tap.
 * @param {{ id?: string, textMy: string, textEn: string, lang: 'my' | 'en' }} opts
 */
export function speakLabel({ id, textMy, textEn, lang = 'my' }) {
  stopSpeaking();

  if (lang === 'en') {
    speakWithBrowserTts(textEn, 'en');
    return;
  }

  // Burmese ('my'): prefer pre-bundled offline-safe MP3 clip first
  if (id && typeof Audio !== 'undefined') {
    try {
      const audio = new Audio(`/audio/my/${encodeURIComponent(id)}.mp3`);
      activeAudio = audio;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Graceful fallback to browser TTS if clip missing or autoplay blocked
          if (activeAudio === audio) activeAudio = null;
          speakWithBrowserTts(textMy, 'my');
        });
      }
      return;
    } catch {
      // Fall through to browser TTS
    }
  }

  speakWithBrowserTts(textMy, 'my');
}
