"use client";

import { useState, useRef, useCallback, useEffect } from "react";

interface UseSmartMicOptions {
  onTranscript: (text: string) => void;
  onInterimTranscript?: (text: string) => void;
  silenceTimeoutMs?: number;
  autoRestart?: boolean;
}

export function useSmartMic(opts: UseSmartMicOptions) {
  const { onTranscript, onInterimTranscript, autoRestart = false } = opts;
  const silenceTimeoutMs = opts.silenceTimeoutMs ?? 1500;

  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);

  const recognitionRef = useRef<any>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shouldRestartRef = useRef(false);
  const lastFinalRef = useRef("");

  useEffect(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    setIsSupported(!!SR);
  }, []);

  const clearSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  }, []);

  const stopListening = useCallback(() => {
    shouldRestartRef.current = false;
    clearSilenceTimer();
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
    lastFinalRef.current = "";
  }, [clearSilenceTimer]);

  const armSilenceTimer = useCallback(() => {
    clearSilenceTimer();
    silenceTimerRef.current = setTimeout(() => {
      if (lastFinalRef.current.trim()) {
        onTranscript(lastFinalRef.current.trim());
        lastFinalRef.current = "";
      }
      if (!autoRestart) stopListening();
    }, silenceTimeoutMs);
  }, [silenceTimeoutMs, autoRestart, onTranscript, clearSilenceTimer, stopListening]);

  const startListening = useCallback(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;

    const recognition = new SR();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onstart = () => setIsListening(true);

    recognition.onresult = (event: any) => {
      let interim = "";
      let finalChunk = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalChunk += t;
        else interim += t;
      }
      if (finalChunk) lastFinalRef.current += (lastFinalRef.current ? " " : "") + finalChunk;
      if (interim && onInterimTranscript) onInterimTranscript(interim);
      armSilenceTimer();
    };

    recognition.onerror = (event: any) => {
      if (event.error === "no-speech" || event.error === "aborted") return;
      console.error("Speech recognition error:", event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      if (shouldRestartRef.current) {
        setTimeout(() => {
          if (shouldRestartRef.current) recognition.start();
        }, 250);
      }
    };

    recognitionRef.current = recognition;
    shouldRestartRef.current = autoRestart;
    recognition.start();
  }, [onInterimTranscript, armSilenceTimer, autoRestart]);

  const toggleListening = useCallback(() => {
    if (isListening) stopListening();
    else startListening();
  }, [isListening, startListening, stopListening]);

  return { isListening, isSupported, startListening, stopListening, toggleListening };
}
