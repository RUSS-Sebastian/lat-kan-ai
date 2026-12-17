import { useCallback, useEffect, useRef, useState } from 'react';

const INITIAL_SILENCE_MS = 6500; // Wait up to 6.5s for user to begin speaking
const SPEECH_SILENCE_MS = 3800; // Auto-stop after 3.8s of quiet once speaking started

/**
 * Continuous browser Web Speech API hook for zero-typing voice input.
 *
 * WHY CONTINUOUS + SILENCE TIMER:
 * - Default Web Speech API (`continuous = false`) cuts off rural speakers on their
 *   very first breath pause mid-sentence.
 * - Enabling `continuous = true` + `interimResults = true` streams words live and
 *   keeps listening across natural pauses until EITHER:
 *     (1) the user taps the mic button to stop, OR
 *     (2) no voice is detected for ~3.8 seconds after the last spoken word.
 * - If Chrome/Android prematurely ends the session before silence expires, we commit
 *   the spoken segment and seamlessly resume without losing earlier words.
 */
export function useSpeechInput({
  lang = 'my',
  onResult,
  silenceTimeoutMs = SPEECH_SILENCE_MS,
}) {
  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const manualStopRef = useRef(false);
  const committedPrefixRef = useRef('');
  const sessionFinalRef = useRef('');
  const hasSpokenRef = useRef(false);
  const onResultRef = useRef(onResult);

  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  const SpeechRecognition =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const isSupported = Boolean(SpeechRecognition);

  const clearSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  }, []);

  const stopListening = useCallback(() => {
    manualStopRef.current = true;
    clearSilenceTimer();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors if already ended
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, [clearSilenceTimer]);

  const armSilenceTimer = useCallback(
    (ms) => {
      clearSilenceTimer();
      silenceTimerRef.current = setTimeout(() => {
        stopListening();
      }, ms);
    },
    [clearSilenceTimer, stopListening]
  );

  useEffect(() => {
    return () => {
      manualStopRef.current = true;
      clearSilenceTimer();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, [clearSilenceTimer]);

  const startSession = useCallback(() => {
    if (!SpeechRecognition || manualStopRef.current) return;

    const recognition = new SpeechRecognition();
    recognition.lang = lang === 'my' ? 'my-MM' : 'en-US';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    sessionFinalRef.current = '';

    recognition.onstart = () => {
      setIsListening(true);
      armSilenceTimer(hasSpokenRef.current ? silenceTimeoutMs : INITIAL_SILENCE_MS);
    };

    recognition.onspeechstart = () => {
      hasSpokenRef.current = true;
      armSilenceTimer(silenceTimeoutMs);
    };

    recognition.onresult = (event) => {
      hasSpokenRef.current = true;
      armSilenceTimer(silenceTimeoutMs);

      let finalPart = '';
      let interimPart = '';

      for (let i = 0; i < event.results.length; i += 1) {
        const result = event.results[i];
        const piece = result?.[0]?.transcript || '';
        if (result.isFinal) {
          finalPart += piece;
        } else {
          interimPart += piece;
        }
      }

      sessionFinalRef.current = finalPart.trim();

      const combined = [
        committedPrefixRef.current,
        sessionFinalRef.current,
        interimPart.trim(),
      ]
        .filter(Boolean)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (combined && onResultRef.current) {
        onResultRef.current(combined);
      }
    };

    recognition.onerror = (event) => {
      const code = event?.error || '';
      // Ignore benign pauses/aborts; let silence timer or manual stop handle lifecycle
      if (code === 'no-speech' || code === 'aborted') {
        return;
      }

      manualStopRef.current = true;
      clearSilenceTimer();
      setIsListening(false);
      setError(
        lang === 'my'
          ? 'အသံမဖမ်းနိုင်ပါ (အင်တာနက် သို့မဟုတ် Mic ခွင့်ပြုချက် စစ်ပါ)'
          : 'Could not capture voice (check internet or microphone permission).'
      );
    };

    recognition.onend = () => {
      // Commit whatever finalized text this session captured
      if (sessionFinalRef.current) {
        committedPrefixRef.current = [
          committedPrefixRef.current,
          sessionFinalRef.current,
        ]
          .filter(Boolean)
          .join(' ')
          .trim();
        sessionFinalRef.current = '';
      }

      // If user hasn't manually stopped AND silence timer hasn't expired, resume listening
      if (!manualStopRef.current && silenceTimerRef.current) {
        try {
          startSession();
          return;
        } catch {
          // Fall through and end cleanly if browser blocks immediate restart
        }
      }

      clearSilenceTimer();
      recognitionRef.current = null;
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [SpeechRecognition, armSilenceTimer, clearSilenceTimer, lang, silenceTimeoutMs]);

  const startListening = useCallback(() => {
    setError('');
    if (!SpeechRecognition) {
      setError(
        lang === 'my'
          ? 'ဒီ Browser မှာ အသံဖမ်းစနစ် မပံ့ပိုးပါ — စာတိုလေး ရိုက်ထည့်နိုင်ပါတယ်'
          : 'Voice input is not supported in this browser — you can type a short note instead.'
      );
      return;
    }

    manualStopRef.current = false;
    committedPrefixRef.current = '';
    sessionFinalRef.current = '';
    hasSpokenRef.current = false;

    try {
      startSession();
    } catch {
      manualStopRef.current = true;
      clearSilenceTimer();
      setIsListening(false);
      setError(
        lang === 'my'
          ? 'အသံဖမ်းစနစ် ဖွင့်မရပါ — စာတိုလေး ရိုက်ထည့်နိုင်ပါတယ်'
          : 'Could not start voice input — you can type a short note instead.'
      );
    }
  }, [SpeechRecognition, clearSilenceTimer, lang, startSession]);

  return {
    isSupported,
    isListening,
    error,
    startListening,
    stopListening,
  };
}
