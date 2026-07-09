"use client";

export const dynamic = "force-dynamic";

import { useEffect, useRef, useState } from "react";
import Sidebar from "@/app/components/Sidebar";
import TopBar from "@/app/components/TopBar";
import MessageBubble from "@/app/components/MessageBubble";
import ChatInput from "@/app/components/ChatInput";
import TranscriptPanel from "@/app/components/TranscriptPanel";
import LiveInterviewMode from "@/app/components/LiveInterviewMode";
import { useAppState } from "@/app/hooks/useAppState";
import type { AppMode } from "@/app/lib/supabase";

export default function Home() {
  const {
    mode, setMode, messages, isLoading,
    resumeText, setResumeText, jdText, setJdText,
    resumeAnalysis, setResumeAnalysis, isMuted, toggleMute,
    sendMessage, stopGeneration, clearSession, qaTranscript,
  } = useAppState();

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sidebar visibility. On desktop these collapse the grid column to 0.
  // On mobile/tablet (<=900px) these control a slide-in overlay instead.
  // Default: left open, right closed on small screens for more chat room;
  // both open on desktop since there's room.
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkSize = () => {
      const mobile = window.innerWidth <= 900;
      setIsMobile(mobile);
      if (mobile) {
        setLeftOpen(false);
        setRightOpen(false);
      }
    };
    checkSize();
    window.addEventListener("resize", checkSize);
    return () => window.removeEventListener("resize", checkSize);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleResumeUpload = async (file: File) => {
    setIsAnalyzing(true);
    try {
      const form = new FormData();
      form.append("file", file);
      if (jdText) form.append("jdText", jdText);

      const res = await fetch("/api/analyze-resume", { method: "POST", body: form });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setResumeText(data.resumeText);
      setResumeAnalysis(data.analysis);
    } catch (err) {
      console.error("Resume upload failed:", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleExport = () => {
    const lines = messages.map((m) => {
      const role = m.role === "user" ? "You" : "Crack_It";
      const q = m.isQuestion ? " [QUESTION]" : "";
      return `[${role}]${q}\n${m.content}\n`;
    });
    const blob = new Blob([`CRACK_IT SESSION TRANSCRIPT\n${"=".repeat(40)}\n\n${lines.join("\n")}`], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `crackit-session-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleModeChange = (newMode: AppMode) => {
    setMode(newMode);
    clearSession();
    if (isMobile) setLeftOpen(false);
  };

  const handleInterviewerQuestion = (text: string, speakAnswer: boolean) => {
    sendMessage(text, speakAnswer);
  };

  return (
    <div
      className="app-shell"
      data-left-collapsed={!isMobile && !leftOpen ? "true" : "false"}
      data-right-collapsed={!isMobile && !rightOpen ? "true" : "false"}
    >
      {/* Backdrop for mobile overlay sidebars */}
      {isMobile && (leftOpen || rightOpen) && (
        <div className="sidebar-backdrop" onClick={() => { setLeftOpen(false); setRightOpen(false); }} />
      )}

      {/* Left sidebar */}
      <div className="sidebar-panel left" data-open={isMobile ? leftOpen : true}>
        {(isMobile ? leftOpen : true) && (
          <Sidebar
            mode={mode}
            onModeChange={handleModeChange}
            jdText={jdText}
            onJdChange={setJdText}
            onResumeUpload={handleResumeUpload}
            resumeAnalysis={resumeAnalysis}
            isAnalyzing={isAnalyzing}
            onClose={() => setLeftOpen(false)}
          />
        )}
      </div>

      {/* Main chat */}
      <main style={{ display: "flex", flexDirection: "column", background: "var(--bg)", overflow: "hidden", minWidth: 0 }}>
        <TopBar
          mode={mode}
          isMuted={isMuted}
          onToggleMute={toggleMute}
          onClear={clearSession}
          onExport={handleExport}
          isLive={messages.length > 0}
          onToggleLeftSidebar={() => setLeftOpen((v) => !v)}
          onToggleRightSidebar={() => setRightOpen((v) => !v)}
        />

        <div style={{ flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: 16 }}>
          {mode === "interview" && (
            <LiveInterviewMode onInterviewerQuestion={handleInterviewerQuestion} isLoading={isLoading} />
          )}

          {messages.length === 0 && (
            <div style={{
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
              flex: 1, textAlign: "center", gap: 16, color: "var(--muted)",
            }}>
              <div style={{
                width: 56, height: 56, borderRadius: 14,
                background: "linear-gradient(135deg, var(--accent), var(--accent2))",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 20, color: "#000",
              }}>C</div>
              <div>
                <h1 style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 22, color: "var(--text)", marginBottom: 8 }}>
                  crack<span style={{ color: "var(--accent)" }}>_it</span>
                </h1>
                <p style={{ fontSize: 13.5, lineHeight: 1.7, maxWidth: 340 }}>
                  Your AI interview copilot. Ask anything — I'll detect questions automatically,
                  give structured answers with code, and build your Q&A transcript in real time.
                </p>
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", marginTop: 8 }}>
                {["Explain useEffect with cleanup", "What is the CAP theorem?", "How does async/await work?", "Difference between REST and GraphQL?"].map((prompt) => (
                  <button key={prompt} onClick={() => sendMessage(prompt)} style={{
                    background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 20,
                    padding: "7px 14px", cursor: "pointer", fontSize: 12, color: "var(--muted)",
                    fontFamily: "DM Sans, sans-serif",
                  }}>
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <MessageBubble key={msg.id} message={msg} isStreaming={isLoading && i === messages.length - 1 && msg.role === "assistant"} />
          ))}
          <div ref={messagesEndRef} />
        </div>

        <ChatInput onSend={sendMessage} isLoading={isLoading} onStop={stopGeneration} />
      </main>

      {/* Right transcript panel */}
      <div className="sidebar-panel right" data-open={isMobile ? rightOpen : true}>
        {(isMobile ? rightOpen : true) && (
          <TranscriptPanel
            qaItems={qaTranscript}
            allMessages={messages}
            resumeAnalysis={resumeAnalysis}
            onExport={handleExport}
            onClose={() => setRightOpen(false)}
          />
        )}
      </div>
    </div>
  );
}
