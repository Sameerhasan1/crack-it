"use client";

import { useState, useRef, useCallback, useEffect } from "react";

interface UseSystemAudioOptions {
  onTranscript: (text: string) => void;
  onInterimTranscript?: (text: string) => void;
  silenceTimeoutMs?: number;
}

export function useSystemAudio(opts: UseSystemAudioOptions) {
  const { onTranscript, onInterimTranscript } = opts;
  const silenceTimeoutMs = opts.silenceTimeoutMs ?? 1500;

  const [isCapturing, setIsCapturing] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<any>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastFinalRef = useRef("");
  const shouldRestartRef = useRef(false);

  useEffect(() => {
    setIsSupported(
      typeof navigator !== "undefined" &&
        !!navigator.mediaDevices &&
        !!(navigator.mediaDevices as any).getDisplayMedia
    );
  }, []);

  const armSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    silenceTimerRef.current = setTimeout(() => {
      if (lastFinalRef.current.trim()) {
        onTranscript(lastFinalRef.current.trim());
        lastFinalRef.current = "";
      }
    }, silenceTimeoutMs);
  }, [silenceTimeoutMs, onTranscript]);

  const stopCapture = useCallback(() => {
    shouldRestartRef.current = false;
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    setIsCapturing(false);
    lastFinalRef.current = "";
  }, []);

  const startCapture = useCallback(async () => {
    setError(null);
    try {
      const stream = await (navigator.mediaDevices as any).getDisplayMedia({
        video: true,
        audio: true,
      });

      const audioTracks = stream.getAudioTracks();
      if (audioTracks.length === 0) {
        stream.getTracks().forEach((t: MediaStreamTrack) => t.stop());
        setError(
          'No audio was shared. When the share dialog opens, make sure to check "Share tab audio" or "Share system audio".'
        );
        return;
      }

      streamRef.current = stream;
      stream.getVideoTracks().forEach((t: MediaStreamTrack) => t.stop());

      const audioCtx = new AudioContext();
      const source = audioCtx.createMediaStreamSource(stream);
      const silentGain = audioCtx.createGain();
      silentGain.gain.value = 0;
      source.connect(silentGain);
      silentGain.connect(audioCtx.destination);
      audioCtxRef.current = audioCtx;

      const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SR) {
        setError("Speech recognition isn't supported in this browser.");
        stopCapture();
        return;
      }

      const recognition = new SR();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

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
        console.error("System audio recognition error:", event.error);
      };

      recognition.onend = () => {
        if (shouldRestartRef.current) {
          setTimeout(() => {
            if (shouldRestartRef.current) recognition.start();
          }, 250);
        }
      };

      recognitionRef.current = recognition;
      shouldRestartRef.current = true;
      recognition.start();
      setIsCapturing(true);

      audioTracks[0].addEventListener("ended", stopCapture);
    } catch (err: any) {
      if (err.name === "NotAllowedError") {
        setError("Permission denied. You need to allow screen/audio sharing to use this feature.");
      } else {
        setError(err.message || "Could not start system audio capture.");
      }
    }
  }, [onInterimTranscript, armSilenceTimer, stopCapture]);

  const toggleCapture = useCallback(() => {
    if (isCapturing) stopCapture();
    else startCapture();
  }, [isCapturing, startCapture, stopCapture]);

  return { isCapturing, isSupported, error, startCapture, stopCapture, toggleCapture };
}
