import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Optional browser Web Speech API hook for zero-typing voice input.
 * Supports Burmese ('my-MM') and English ('en-US') on compatible browsers (Chrome/Android),
 * and fails gracefully when unsupported or offline.
 */
export function useSpeechInput({ lang = 'my', onResult }) {
  const recognitionRef = useRef(null);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState('');

  const SpeechRecognition =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const isSupported = Boolean(SpeechRecognition);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore cleanup errors if recognition already stopped
        }
      }
    };
  }, []);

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

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = lang === 'my' ? 'my-MM' : 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => {
        setIsListening(false);
        setError(
          lang === 'my'
            ? 'အသံမဖမ်းနိုင်ပါ (အင်တာနက် သို့မဟုတ် Mic ခွင့်ပြုချက် စစ်ပါ)'
            : 'Could not capture voice (check internet or microphone permission).'
        );
      };
      recognition.onresult = (event) => {
        const transcript = event?.results?.[0]?.[0]?.transcript?.trim();
        if (transcript && onResult) {
          onResult(transcript);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setError(
        lang === 'my'
          ? 'အသံဖမ်းစနစ် ဖွင့်မရပါ — စာတိုလေး ရိုက်ထည့်နိုင်ပါတယ်'
          : 'Could not start voice input — you can type a short note instead.'
      );
    }
  }, [SpeechRecognition, lang, onResult]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
    }
    setIsListening(false);
  }, []);

  return {
    isSupported,
    isListening,
    error,
    startListening,
    stopListening,
  };
}
