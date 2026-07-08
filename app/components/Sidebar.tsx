"use client";

import { useRef, useState } from "react";
import type { AppMode } from "@/app/lib/supabase";
import type { ResumeAnalysis } from "@/app/hooks/useAppState";

interface SidebarProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  jdText: string;
  onJdChange: (text: string) => void;
  onResumeUpload: (file: File) => Promise<void>;
  resumeAnalysis: ResumeAnalysis | null;
  isAnalyzing: boolean;
  onClose: () => void;
}

const MODES: { id: AppMode; label: string; color: string; desc: string }[] = [
  { id: "general", label: "General Chat", color: "#7C6FFF", desc: "General coding & career Q&A" },
  { id: "interview", label: "Interview Prep", color: "#4EFFA0", desc: "Simulated technical interview" },
  { id: "domain", label: "Domain Q&A", color: "#A78BFA", desc: "Deep domain-specific answers" },
];

export default function Sidebar({
  mode, onModeChange, jdText, onJdChange, onResumeUpload, resumeAnalysis, isAnalyzing, onClose,
}: SidebarProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = async (file: File) => {
    if (!file) return;
    await onResumeUpload(file);
  };

  return (
    <aside style={{ background: "var(--surface)", borderRight: "1px solid var(--border)", width: "100%" }} className="flex flex-col h-full">
      <div style={{ borderBottom: "1px solid var(--border)" }} className="flex items-center justify-between gap-3 px-5 py-5">
        <div className="flex items-center gap-3">
          <div style={{
            background: "linear-gradient(135deg, var(--accent), var(--accent2))",
            borderRadius: 8, width: 32, height: 32,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 13, color: "#000",
          }}>C</div>
          <span style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 18, letterSpacing: -0.5 }}>
            crack<span style={{ color: "var(--accent)" }}>_it</span>
          </span>
        </div>
        {/* Close button — only relevant on mobile/tablet overlay, harmless on desktop */}
        <button
          onClick={onClose}
          className="md-hide-close"
          style={{
            width: 30, height: 30, borderRadius: 8, background: "var(--surface2)",
            border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", color: "var(--muted)", fontSize: 15, flexShrink: 0,
          }}
        >
          <i className="ti ti-x" />
        </button>
      </div>

      <div className="px-3 pt-4 pb-2">
        <div style={{ fontSize: 10, fontWeight: 600, color: "var(--muted)", letterSpacing: 1.5 }} className="uppercase px-2 mb-2">
          Mode
        </div>
        {MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => onModeChange(m.id)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all"
            style={{
              background: mode === m.id ? `${m.color}18` : "transparent",
              color: mode === m.id ? m.color : "var(--muted)",
              border: "none", cursor: "pointer", marginBottom: 2,
            }}
          >
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: mode === m.id ? m.color : "var(--muted)", flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 500 }}>{m.label}</div>
              <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 1 }}>{m.desc}</div>
            </div>
          </button>
        ))}
      </div>

      <div style={{ height: 1, background: "var(--border)", margin: "12px 0" }} />

      <div className="px-3">
        <div style={{ fontSize: 10, fontWeight: 600, color: "var(--muted)", letterSpacing: 1.5 }} className="uppercase px-1 mb-2">
          Resume (optional)
        </div>
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const f = e.dataTransfer.files[0];
            if (f) handleFile(f);
          }}
          onClick={() => fileRef.current?.click()}
          style={{
            border: `1px dashed ${dragOver ? "var(--accent)" : "var(--border)"}`,
            borderRadius: 10, padding: "14px 12px", textAlign: "center", cursor: "pointer",
            background: dragOver ? "rgba(124,111,255,0.05)" : "transparent",
          }}
        >
          <input ref={fileRef} type="file" accept=".pdf,.txt,.docx" className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
          {isAnalyzing ? (
            <div style={{ color: "var(--accent)", fontSize: 12 }}>
              <i className="ti ti-loader-2" style={{ fontSize: 20, display: "block", marginBottom: 6, animation: "spin 1s linear infinite" }} />
              Analyzing resume…
            </div>
          ) : resumeAnalysis ? (
            <div style={{ color: "var(--accent2)", fontSize: 12 }}>
              <i className="ti ti-circle-check" style={{ fontSize: 20, display: "block", marginBottom: 6 }} />
              Resume loaded ✓
              <div style={{ color: "var(--muted)", fontSize: 11, marginTop: 2 }}>Click to replace</div>
            </div>
          ) : (
            <>
              <i className="ti ti-file-text" style={{ fontSize: 20, color: "var(--muted)", display: "block", marginBottom: 6 }} />
              <div style={{ fontSize: 11.5, color: "var(--muted)", lineHeight: 1.5 }}>
                <span style={{ color: "var(--accent)", fontWeight: 500, display: "block", marginBottom: 2 }}>Upload Resume</span>
                PDF or TXT · Auto-analyzed
              </div>
            </>
          )}
        </div>

        {resumeAnalysis && (
          <div style={{ marginTop: 10, background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 10, padding: "10px 12px" }}>
            <div style={{ fontSize: 10, fontWeight: 600, color: "var(--muted)", letterSpacing: 1, textTransform: "uppercase", marginBottom: 6 }}>
              Detected Skills
            </div>
            <div className="flex flex-wrap gap-1">
              {resumeAnalysis.techStack.slice(0, 8).map((s) => (
                <span key={s} style={{
                  background: "rgba(78,255,160,0.1)", border: "1px solid rgba(78,255,160,0.25)",
                  color: "var(--accent2)", fontSize: 11, padding: "2px 8px", borderRadius: 20,
                  fontFamily: "DM Mono, monospace",
                }}>{s}</span>
              ))}
            </div>
            {resumeAnalysis.jdMatch && (
              <div style={{ marginTop: 8, fontSize: 11, color: "var(--muted)", lineHeight: 1.5 }}>
                <span style={{ color: "var(--accent)", fontWeight: 500 }}>JD Match: </span>
                {resumeAnalysis.jdMatch}
              </div>
            )}
          </div>
        )}
      </div>

      <div style={{ height: 1, background: "var(--border)", margin: "12px 0" }} />

      <div className="px-3">
        <div style={{ fontSize: 10, fontWeight: 600, color: "var(--muted)", letterSpacing: 1.5 }} className="uppercase px-1 mb-2">
          Job Description (optional)
        </div>
        <textarea
          value={jdText}
          onChange={(e) => onJdChange(e.target.value)}
          placeholder="Paste the JD here to tailor responses…"
          rows={5}
          style={{
            width: "100%", background: "var(--surface2)", border: "1px solid var(--border)",
            borderRadius: 10, padding: "10px 12px", fontFamily: "DM Sans, sans-serif",
            fontSize: 12, color: "var(--text)", resize: "vertical", outline: "none", minHeight: 90,
          }}
        />
      </div>

      <div style={{ marginTop: "auto", padding: "12px 16px", borderTop: "1px solid var(--border)" }}>
        <div style={{ fontSize: 10.5, color: "var(--muted)", textAlign: "center", lineHeight: 1.6 }}>
          Powered by Gemini 2.5 Flash · Free Tier<br />
          <span style={{ color: "var(--border)" }}>Supabase · Vercel</span>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (min-width: 901px) {
          .md-hide-close { display: none; }
        }
      `}</style>
    </aside>
  );
}
