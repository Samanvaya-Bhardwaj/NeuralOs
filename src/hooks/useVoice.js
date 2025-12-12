import { useCallback, useEffect, useRef, useState } from 'react';

const getRecognition = () => {
  if (typeof window === 'undefined') return null;
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) return null;
  const recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = 'en-US';
  return recognition;
};

export const useVoice = (onResult) => {
  const recognitionRef = useRef(null);
  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    const rec = getRecognition();
    if (!rec) return;
    recognitionRef.current = rec;
    setIsSupported(true);

    const handleResult = (event) => {
      let interim = '';
      let finalText = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const text = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalText += text;
        } else {
          interim += text;
        }
      }
      const merged = (finalText || interim).trim();
      setTranscript(merged);
      if (finalText && onResult) {
        onResult(finalText.trim());
      }
    };

    const handleError = (e) => {
      // Chrome can emit "network" even offline for speech; surface a friendly message
      const friendly =
        e.error === 'network'
          ? 'Speech service not reachable. Use Chrome on HTTPS/localhost and check mic permissions.'
          : e.error;
      setError(friendly);
      setIsListening(false);
    };

    const handleEnd = () => {
      setIsListening(false);
    };

    rec.addEventListener('result', handleResult);
    rec.addEventListener('error', handleError);
    rec.addEventListener('end', handleEnd);

    return () => {
      rec.removeEventListener('result', handleResult);
      rec.removeEventListener('error', handleError);
      rec.removeEventListener('end', handleEnd);
      rec.stop();
    };
  }, [onResult]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current || !isSupported) return;
    if (isListening) return;
    try {
      // Reset any previous session before starting a new one
      recognitionRef.current.abort();
      recognitionRef.current.start();
      setTranscript('');
      setError(null);
      setIsListening(true);
    } catch (err) {
      setError(err.message);
    }
  }, [isSupported, isListening]);

  const stopListening = useCallback(() => {
    if (!recognitionRef.current || !isSupported) return;
    if (!isListening) return;
    try {
      recognitionRef.current.stop();
      recognitionRef.current.abort();
    } catch (err) {
      setError(err.message);
    }
    setIsListening(false);
  }, [isSupported, isListening]);

  return {
    isSupported,
    isListening,
    transcript,
    error,
    startListening,
    stopListening,
  };
};

export default useVoice;
