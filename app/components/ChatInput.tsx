"use client";

import { useState, useRef, useEffect, KeyboardEvent } from "react";
import { useMic } from "@/app/hooks/useMic";

interface ChatInputProps {
  onSend: (text: string) => void;
  isLoading: boolean;
  onStop: () => void;
}

export default function ChatInput({ onSend, isLoading, onStop }: ChatInputProps) {
  const [text, setText] = useState("");
  const [interimText, setInterimText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { isListening, isSupported, toggleListening } = useMic({
    onTranscript: (t) => {
      setText((prev) => (prev ? prev + " " + t : t).trim());
      setInterimText("");
    },
    onInterimTranscript: setInterimText,
  });

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + "px";
    }
  }, [text]);

  const handleSend = () => {
    const val = text.trim();
    if (!val || isLoading) return;
    onSend(val);
    setText("");
    setInterimText("");
    if (textareaRef.current) textareaRef.current.style.height = "44px";
  };

  const handleKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const displayText = text + (interimText ? (text ? " " : "") + interimText : "");

  return (
    <div style={{ padding: "12px 14px", borderTop: "1px solid var(--border)" }}>
      <div style={{ height: 24, display: "flex", alignItems: "center", marginBottom: 6 }}>
        {isListening ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--danger)", fontSize: 12 }}>
            <div style={{ display: "flex", gap: 3, alignItems: "flex-end" }}>
              {[10, 18, 24, 14, 20].map((h, i) => (
                <div key={i} className="voice-bar" style={{ width: 3, height: h, background: "var(--danger)", borderRadius: 3, animationDelay: `${i * 0.1}s` }} />
              ))}
            </div>
            <span className="hide-xs">Listening… speak your answer</span>
          </div>
        ) : interimText ? (
          <div style={{ fontSize: 12, color: "var(--muted)", fontStyle: "italic" }}>{interimText}</div>
        ) : null}
      </div>

      <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
        <textarea
          ref={textareaRef}
          value={displayText}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Type a message… (Enter to send)"
          rows={1}
          style={{
            flex: 1, minWidth: 0, background: "var(--surface)",
            border: `1px solid ${text || interimText ? "var(--accent)" : "var(--border)"}`,
            borderRadius: 12, padding: "11px 14px", fontFamily: "DM Sans, sans-serif",
            fontSize: 13.5, color: "var(--text)", outline: "none", resize: "none",
            minHeight: 44, maxHeight: 120, lineHeight: 1.5,
          }}
        />

        {isSupported && (
          <button
            onClick={toggleListening}
            title={isListening ? "Stop listening" : "Start voice input"}
            style={{
              width: 44, height: 44, borderRadius: 12, flexShrink: 0, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
              background: isListening ? "rgba(255,91,107,0.2)" : "var(--surface)",
              border: isListening ? "1px solid rgba(255,91,107,0.5)" : "1px solid var(--border)",
              color: isListening ? "var(--danger)" : "var(--muted)",
              animation: isListening ? "micpulse 1s ease-in-out infinite" : "none",
            }}
          >
            <i className={`ti ${isListening ? "ti-microphone-off" : "ti-microphone"}`} />
          </button>
        )}

        <button
          onClick={isLoading ? onStop : handleSend}
          style={{
            width: 44, height: 44, borderRadius: 12, flexShrink: 0,
            background: isLoading ? "rgba(255,91,107,0.2)" : "var(--accent)",
            border: isLoading ? "1px solid rgba(255,91,107,0.4)" : "none", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
            color: isLoading ? "var(--danger)" : "#fff",
          }}
          title={isLoading ? "Stop generating" : "Send message"}
        >
          <i className={`ti ${isLoading ? "ti-player-stop" : "ti-send"}`} />
        </button>
      </div>

      <style>{`
        @keyframes micpulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.08); } }
        @media (max-width: 420px) { .hide-xs { display: none; } }
      `}</style>
    </div>
  );
}
