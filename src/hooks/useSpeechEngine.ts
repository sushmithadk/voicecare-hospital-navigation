import { useCallback, useEffect, useRef, useState } from 'react';
import type { LanguageCode } from '../data/hospitalMap.ts';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal?: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  }
}

function getSpeechLocale(lang: LanguageCode): string {
  if (lang === 'hi') return 'hi-IN';
  if (lang === 'kn') return 'kn-IN';
  return 'en-IN';
}

export function useSpeechEngine() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [micError, setMicError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const speechAttemptIdRef = useRef(0);
  const speechSafetyTimerRef = useRef<number | null>(null);

  const clearSpeechSafetyTimer = useCallback(() => {
    if (speechSafetyTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(speechSafetyTimerRef.current);
      speechSafetyTimerRef.current = null;
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    speechAttemptIdRef.current += 1;
    clearSpeechSafetyTimer();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [clearSpeechSafetyTimer]);

  const speakWithBrowserFallback = useCallback(
    (text: string, lang: LanguageCode, attemptId: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setIsSpeaking(false);
        return;
      }
      if (speechAttemptIdRef.current !== attemptId) return;

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = getSpeechLocale(lang);
      utterance.rate = 0.94;

      const voices = window.speechSynthesis.getVoices();
      const prefix = lang === 'hi' ? 'hi' : lang === 'kn' ? 'kn' : 'en';
      const matchingVoice = voices.find((v) =>
        v.lang.toLowerCase().startsWith(prefix)
      );
      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }

      utterance.onend = () => {
        clearSpeechSafetyTimer();
        if (speechAttemptIdRef.current === attemptId) {
          setIsSpeaking(false);
        }
      };
      utterance.onerror = () => {
        clearSpeechSafetyTimer();
        if (speechAttemptIdRef.current === attemptId) {
          setIsSpeaking(false);
        }
      };

      // Guard against browser speechSynthesis silently stalling without firing onend
      clearSpeechSafetyTimer();
      speechSafetyTimerRef.current = window.setTimeout(() => {
        if (speechAttemptIdRef.current === attemptId) {
          setIsSpeaking(false);
        }
      }, Math.min(45000, Math.max(8000, text.length * 140)));

      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [clearSpeechSafetyTimer]
  );

  const speakText = useCallback(
    async (text: string, lang: LanguageCode) => {
      const clean = text.trim();
      if (!clean) return;

      stopSpeaking();
      const attemptId = ++speechAttemptIdRef.current;
      setIsSpeaking(true);

      try {
        const res = await fetch('/api/voice/speak', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: clean, language: lang }),
        });

        if (speechAttemptIdRef.current !== attemptId) return;

        if (!res.ok) {
          speakWithBrowserFallback(clean, lang, attemptId);
          return;
        }

        const data = (await res.json()) as {
          audioBase64?: string;
          mimeType?: string;
        };

        if (!data.audioBase64 || speechAttemptIdRef.current !== attemptId) {
          speakWithBrowserFallback(clean, lang, attemptId);
          return;
        }

        const audio = new Audio(
          `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`
        );
        audioRef.current = audio;
        audio.onended = () => {
          if (speechAttemptIdRef.current === attemptId) {
            setIsSpeaking(false);
            audioRef.current = null;
          }
        };
        audio.onerror = () => {
          if (speechAttemptIdRef.current === attemptId) {
            speakWithBrowserFallback(clean, lang, attemptId);
          }
        };
        await audio.play();
      } catch {
        if (speechAttemptIdRef.current === attemptId) {
          speakWithBrowserFallback(clean, lang, attemptId);
        }
      }
    },
    [speakWithBrowserFallback, stopSpeaking]
  );

  const cleanupMediaStream = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsListening(false);
    setInterimTranscript('');
  }, []);

  const startMediaRecorderFallback = useCallback(
    async (
      lang: LanguageCode,
      onTranscript: (text: string) => void,
      permissionErrorText: string
    ) => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          setMicError(permissionErrorText);
          setIsListening(false);
          return;
        }
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;
        audioChunksRef.current = [];

        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) {
            audioChunksRef.current.push(e.data);
          }
        };

        recorder.onstop = async () => {
          cleanupMediaStream();
          setIsListening(false);
          setInterimTranscript('');
          const blob = new Blob(audioChunksRef.current, {
            type: recorder.mimeType || 'audio/webm',
          });
          if (blob.size < 256) return;

          setIsTranscribing(true);
          try {
            const reader = new FileReader();
            const base64 = await new Promise<string>((resolve, reject) => {
              reader.onloadend = () => {
                const result = reader.result as string;
                const encoded = result.split(',')[1] || '';
                resolve(encoded);
              };
              reader.onerror = () => reject(new Error('Failed to read audio'));
              reader.readAsDataURL(blob);
            });

            const resp = await fetch('/api/voice/transcribe', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                audioBase64: base64,
                mimeType: blob.type || 'audio/webm',
                language: lang,
              }),
            });
            if (resp.ok) {
              const data = (await resp.json()) as { transcript?: string };
              if (data.transcript && data.transcript.trim()) {
                onTranscript(data.transcript.trim());
              }
            } else {
              setMicError(permissionErrorText);
            }
          } catch {
            setMicError(permissionErrorText);
          } finally {
            setIsTranscribing(false);
          }
        };

        recorder.start();
        setIsListening(true);
      } catch {
        cleanupMediaStream();
        setIsListening(false);
        setMicError(permissionErrorText);
      }
    },
    [cleanupMediaStream]
  );

  const startListening = useCallback(
    async (
      lang: LanguageCode,
      onTranscript: (text: string) => void,
      permissionErrorText: string,
      noSpeechErrorText?: string
    ) => {
      setMicError(null);
      setInterimTranscript('');
      stopSpeaking();

      if (isListening) {
        stopListening();
        return;
      }

      const SpeechRec =
        typeof window !== 'undefined'
          ? window.SpeechRecognition || window.webkitSpeechRecognition
          : undefined;

      if (SpeechRec) {
        try {
          const recognition = new SpeechRec();
          recognitionRef.current = recognition;
          recognition.lang = getSpeechLocale(lang);
          recognition.interimResults = true;
          recognition.maxAlternatives = 1;
          recognition.continuous = false;

          let resolved = false;
          let latestTranscript = '';

          recognition.onresult = (event) => {
            let combined = '';
            let hasFinal = false;
            for (let i = 0; i < event.results.length; i++) {
              const res = event.results[i];
              const part = res?.[0]?.transcript ?? '';
              combined += part;
              if (res?.isFinal) {
                hasFinal = true;
              }
            }
            const trimmed = combined.trim();
            latestTranscript = trimmed;
            setInterimTranscript(trimmed);

            if (hasFinal && trimmed) {
              resolved = true;
              setIsListening(false);
              setInterimTranscript('');
              recognitionRef.current = null;
              onTranscript(trimmed);
            }
          };

          recognition.onerror = (event) => {
            recognitionRef.current = null;
            setIsListening(false);
            setInterimTranscript('');
            if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
              setMicError(permissionErrorText);
            } else if (event.error === 'no-speech') {
              if (noSpeechErrorText) {
                setMicError(noSpeechErrorText);
              }
            } else if (event.error === 'aborted') {
              // User cancelled cleanly
            } else if (!resolved) {
              void startMediaRecorderFallback(lang, onTranscript, permissionErrorText);
            }
          };

          recognition.onend = () => {
            if (!resolved && latestTranscript) {
              resolved = true;
              onTranscript(latestTranscript);
            }
            setIsListening(false);
            setInterimTranscript('');
            recognitionRef.current = null;
          };

          setIsListening(true);
          recognition.start();
          return;
        } catch {
          // Fall through to MediaRecorder fallback
        }
      }

      await startMediaRecorderFallback(lang, onTranscript, permissionErrorText);
    },
    [isListening, startMediaRecorderFallback, stopListening, stopSpeaking]
  );

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopListening();
      cleanupMediaStream();
    };
  }, [cleanupMediaStream, stopListening, stopSpeaking]);

  return {
    isSpeaking,
    isListening,
    isTranscribing,
    interimTranscript,
    micError,
    clearMicError: () => setMicError(null),
    speakText,
    stopSpeaking,
    startListening,
    stopListening,
  };
}
