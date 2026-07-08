"use client";

import type { ChatMessage, ResumeAnalysis } from "@/app/hooks/useAppState";

interface TranscriptPanelProps {
  qaItems: ChatMessage[];
  allMessages: ChatMessage[];
  resumeAnalysis: ResumeAnalysis | null;
  onExport: () => void;
  onClose: () => void;
}

function timeLabel(date: Date): string {
  const now = new Date();
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
  const mins = Math.floor(diff / 60);
  const secs = diff % 60;
  return `${mins}:${secs.toString().padStart(2, "0")} ago`;
}

function getAnswerFor(question: ChatMessage, messages: ChatMessage[]): string {
  const idx = messages.findIndex((m) => m.id === question.id);
  if (idx === -1) return "";
  const next = messages[idx + 1];
  if (!next || next.role !== "assistant") return "";
  return next.content
    .replace(/\[QUESTION_DETECTED\]/gi, "")
    .replace(/```[\s\S]*?```/g, "[code block]")
    .replace(/[#*_`]/g, "")
    .trim()
    .slice(0, 120);
}

export default function TranscriptPanel({ qaItems, allMessages, resumeAnalysis, onExport, onClose }: TranscriptPanelProps) {
  const detectedKeywords = Array.from(
    new Set(
      allMessages
        .map((m) => m.content)
        .join(" ")
        .match(/\b(React|Vue|Angular|Node|Python|JavaScript|TypeScript|SQL|NoSQL|MongoDB|PostgreSQL|AWS|Docker|Kubernetes|GraphQL|REST|API|CSS|HTML|Git|Linux|Java|Go|Rust|Swift|Kotlin|Redis|Kafka|Microservices|CI\/CD|TDD|Agile|Scrum)\b/gi) ?? []
    )
  ).slice(0, 12);

  return (
    <aside style={{ background: "var(--surface)", borderLeft: "1px solid var(--border)", width: "100%" }} className="flex flex-col h-full">
      <div style={{ padding: "16px 16px 14px", borderBottom: "1px solid var(--border)" }} className="flex items-center justify-between">
        <div className="flex items-center gap-2" style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 14 }}>
          <i className="ti ti-list-check" style={{ fontSize: 16, color: "var(--accent)" }} />
          Q&A Transcript
          <span style={{ background: "rgba(124,111,255,0.2)", color: "var(--accent)", borderRadius: 20, fontSize: 11, padding: "2px 8px", fontFamily: "DM Mono, monospace" }}>
            {qaItems.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={onExport} title="Export transcript" style={{
            width: 28, height: 28, borderRadius: 6, background: "var(--surface2)", border: "1px solid var(--border)",
            display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 13, color: "var(--muted)",
          }}>
            <i className="ti ti-download" />
          </button>
          <button onClick={onClose} className="md-hide-close" title="Close panel" style={{
            width: 28, height: 28, borderRadius: 6, background: "var(--surface2)", border: "1px solid var(--border)",
            display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 13, color: "var(--muted)",
          }}>
            <i className="ti ti-x" />
          </button>
        </div>
      </div>

      {detectedKeywords.length > 0 && (
        <div style={{ margin: "10px 12px 0", background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 10, padding: "10px 12px" }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: "var(--muted)", letterSpacing: 1, textTransform: "uppercase", marginBottom: 6 }}>
            Topics Covered
          </div>
          <div className="flex flex-wrap gap-1">
            {detectedKeywords.map((k) => (
              <span key={k} style={{
                background: "rgba(124,111,255,0.12)", border: "1px solid rgba(124,111,255,0.25)",
                color: "var(--accent)", fontSize: 11, padding: "2px 8px", borderRadius: 20, fontFamily: "DM Mono, monospace",
              }}>{k}</span>
            ))}
          </div>
        </div>
      )}

      {resumeAnalysis && (
        <div style={{ margin: "10px 12px 0", background: "rgba(78,255,160,0.05)", border: "1px solid rgba(78,255,160,0.2)", borderRadius: 10, padding: "10px 12px" }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: "var(--accent2)", letterSpacing: 1, textTransform: "uppercase", marginBottom: 5 }}>
            Resume Summary
          </div>
          <p style={{ fontSize: 11.5, color: "var(--muted)", lineHeight: 1.55, margin: 0 }}>{resumeAnalysis.summary}</p>
        </div>
      )}

      <div style={{ flex: 1, overflowY: "auto", padding: "10px 12px", display: "flex", flexDirection: "column", gap: 10 }}>
        {qaItems.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--muted)" }}>
            <i className="ti ti-message-question" style={{ fontSize: 32, display: "block", marginBottom: 10, opacity: 0.4 }} />
            <div style={{ fontSize: 12, lineHeight: 1.6 }}>Questions detected during your session will appear here.</div>
          </div>
        ) : (
          qaItems.map((q, i) => {
            const answer = getAnswerFor(q, allMessages);
            return (
              <div key={q.id} style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 10, padding: 12 }}>
                <div className="flex items-start gap-2" style={{ marginBottom: 6 }}>
                  <i className="ti ti-question-mark" style={{ color: "var(--accent)", fontSize: 14, flexShrink: 0, marginTop: 1 }} />
                  <div style={{ fontSize: 12, color: "var(--text)", lineHeight: 1.5 }}>{q.content}</div>
                </div>
                {answer && (
                  <div style={{ borderTop: "1px solid var(--border)", paddingTop: 8, marginTop: 4 }}>
                    <div style={{ fontSize: 10, fontWeight: 600, color: "var(--accent2)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 3 }}>
                      Answer
                    </div>
                    <div style={{ fontSize: 11.5, color: "var(--muted)", lineHeight: 1.5 }}>
                      {answer}{answer.length >= 120 ? "…" : ""}
                    </div>
                  </div>
                )}
                <div style={{ fontSize: 10, color: "var(--muted)", fontFamily: "DM Mono, monospace", marginTop: 6 }}>
                  Q{i + 1} · {timeLabel(q.timestamp)}
                </div>
              </div>
            );
          })
        )}
      </div>

      <style>{`
        @media (min-width: 901px) {
          .md-hide-close { display: none; }
        }
      `}</style>
    </aside>
  );
}
