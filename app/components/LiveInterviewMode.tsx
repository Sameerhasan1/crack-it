"use client";

import { useState, useCallback } from "react";
import { useSmartMic } from "@/app/hooks/useSmartMic";
import { useSystemAudio } from "@/app/hooks/useSystemAudio";

interface LiveInterviewModeProps {
  onInterviewerQuestion: (text: string, speakAnswer: boolean) => void;
  isLoading: boolean;
}

export default function LiveInterviewMode({ onInterviewerQuestion, isLoading }: LiveInterviewModeProps) {
  const [speakAnswers, setSpeakAnswers] = useState(false);
  const [liveCaption, setLiveCaption] = useState("");
  const [source, setSource] = useState<"system" | "mic" | null>(null);

  const handleFinalTranscript = useCallback(
    (text: string, src: "system" | "mic") => {
      setLiveCaption("");
      setSource(null);
      onInterviewerQuestion(text, speakAnswers);
    },
    [onInterviewerQuestion, speakAnswers]
  );

  const systemAudio = useSystemAudio({
    onTranscript: (t) => handleFinalTranscript(t, "system"),
    onInterimTranscript: (t) => { setSource("system"); setLiveCaption(t); },
    silenceTimeoutMs: 1200,
  });

  const mic = useSmartMic({
    onTranscript: (t) => handleFinalTranscript(t, "mic"),
    onInterimTranscript: (t) => { setSource("mic"); setLiveCaption(t); },
    silenceTimeoutMs: 1200,
    autoRestart: true,
  });

  const isLive = systemAudio.isCapturing || mic.isListening;

  return (
    <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: 14, marginBottom: 12 }}>
      <div className="flex items-center justify-between flex-wrap gap-2" style={{ marginBottom: 12 }}>
        <div className="flex items-center gap-2">
          <i className="ti ti-headphones" style={{ color: "var(--accent)", fontSize: 16 }} />
          <span style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 13.5 }}>Live Interview Mode</span>
        </div>

        <button
          onClick={() => setSpeakAnswers((v) => !v)}
          title={speakAnswers ? "AI will speak answers aloud" : "AI answers stay silent (text only)"}
          style={{
            display: "flex", alignItems: "center", gap: 6,
            background: speakAnswers ? "rgba(124,111,255,0.15)" : "var(--surface2)",
            border: `1px solid ${speakAnswers ? "var(--accent)" : "var(--border)"}`,
            borderRadius: 20, padding: "4px 10px", cursor: "pointer",
            fontSize: 11, color: speakAnswers ? "var(--accent)" : "var(--muted)",
          }}
        >
          <i className={`ti ${speakAnswers ? "ti-volume" : "ti-volume-off"}`} style={{ fontSize: 13 }} />
          {speakAnswers ? "Voice on" : "Silent mode"}
        </button>
      </div>

      <div className="flex gap-2" style={{ marginBottom: 10, flexWrap: "wrap" }}>
        <button
          onClick={systemAudio.isSupported ? systemAudio.toggleCapture : undefined}
          disabled={!systemAudio.isSupported}
          style={{
            flex: "1 1 140px", display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
            padding: "10px 8px", borderRadius: 10,
            cursor: systemAudio.isSupported ? "pointer" : "not-allowed",
            background: systemAudio.isCapturing ? "rgba(78,255,160,0.12)" : "var(--surface2)",
            border: `1px solid ${systemAudio.isCapturing ? "var(--accent2)" : "var(--border)"}`,
            opacity: systemAudio.isSupported ? 1 : 0.4,
          }}
        >
          <i className="ti ti-speakerphone" style={{
            fontSize: 18, color: systemAudio.isCapturing ? "var(--accent2)" : "var(--muted)",
            animation: systemAudio.isCapturing ? "pulse-dot 1.2s infinite" : "none",
          }} />
          <span style={{ fontSize: 11, fontWeight: 500, color: systemAudio.isCapturing ? "var(--accent2)" : "var(--muted)", textAlign: "center" }}>
            {systemAudio.isCapturing ? "Listening to call…" : "Capture Interviewer Audio"}
          </span>
        </button>

        <button
          onClick={mic.isSupported ? mic.toggleListening : undefined}
          disabled={!mic.isSupported}
          style={{
            flex: "1 1 140px", display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
            padding: "10px 8px", borderRadius: 10,
            cursor: mic.isSupported ? "pointer" : "not-allowed",
            background: mic.isListening ? "rgba(255,91,107,0.12)" : "var(--surface2)",
            border: `1px solid ${mic.isListening ? "var(--danger)" : "var(--border)"}`,
            opacity: mic.isSupported ? 1 : 0.4,
          }}
        >
          <i className="ti ti-microphone" style={{
            fontSize: 18, color: mic.isListening ? "var(--danger)" : "var(--muted)",
            animation: mic.isListening ? "pulse-dot 1.2s infinite" : "none",
          }} />
          <span style={{ fontSize: 11, fontWeight: 500, color: mic.isListening ? "var(--danger)" : "var(--muted)", textAlign: "center" }}>
            {mic.isListening ? "Listening to you…" : "Practice Solo (Mic)"}
          </span>
        </button>
      </div>

      {systemAudio.error && (
        <div style={{
          background: "rgba(255,91,107,0.08)", border: "1px solid rgba(255,91,107,0.25)",
          borderRadius: 8, padding: "8px 10px", fontSize: 11.5, color: "var(--danger)",
          lineHeight: 1.5, marginBottom: 8,
        }}>
          <i className="ti ti-alert-triangle" style={{ marginRight: 5 }} />
          {systemAudio.error}
        </div>
      )}

      {isLive && (
        <div style={{
          background: "var(--bg)", border: "1px solid var(--border)",
          borderRadius: 8, padding: "10px 12px", minHeight: 38,
          display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap",
        }}>
          <span style={{
            fontSize: 10, fontWeight: 600, textTransform: "uppercase",
            color: source === "system" ? "var(--accent2)" : "var(--danger)", flexShrink: 0,
          }}>
            {source === "system" ? "Interviewer" : source === "mic" ? "You" : ""}
          </span>
          <span style={{ fontSize: 12.5, color: "var(--text)", fontStyle: liveCaption ? "normal" : "italic", opacity: liveCaption ? 1 : 0.5 }}>
            {liveCaption || "Waiting for speech…"}
          </span>
        </div>
      )}

      {!systemAudio.isSupported && (
        <p style={{ fontSize: 11, color: "var(--muted)", marginTop: 8, lineHeight: 1.5 }}>
          System audio capture needs Chrome or Edge. When you click it, choose
          "Share Tab Audio" or "Share System Audio" in the dialog that opens.
        </p>
      )}

      <style>{`@keyframes pulse-dot { 0%,100% { opacity: 1; } 50% { opacity: 0.35; } }`}</style>
    </div>
  );
}
