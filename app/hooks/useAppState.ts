"use client";

import { useState, useCallback, useRef } from "react";
import { createSession } from "@/app/lib/supabase";
import type { AppMode } from "@/app/lib/supabase";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  isQuestion: boolean;
  timestamp: Date;
}

export interface ResumeAnalysis {
  skills: string[];
  techStack: string[];
  experience: string;
  summary: string;
  jdMatch?: string;
}

export function useAppState() {
  const [mode, setMode] = useState<AppMode>("general");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [resumeText, setResumeText] = useState<string | null>(null);
  const [jdText, setJdText] = useState("");
  const [resumeAnalysis, setResumeAnalysis] = useState<ResumeAnalysis | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  const initSession = useCallback(async (newMode?: AppMode) => {
    const m = newMode ?? mode;
    const session = await createSession(m);
    setSessionId(session.id);
    setMessages([]);
    return session.id;
  }, [mode]);

  const sendMessage = useCallback(async (userText: string, forceSpeak?: boolean) => {
    if (!userText.trim() || isLoading) return;

    let sid = sessionId;
    if (!sid) sid = await initSession();

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: userText,
      isQuestion: false,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    const assistantId = crypto.randomUUID();
    const assistantMsg: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      isQuestion: false,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, assistantMsg]);

    abortRef.current = new AbortController();

    try {
      const allMessages = [...messages, userMsg].map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: allMessages, sessionId: sid, mode, resumeText, jdText: jdText || undefined }),
        signal: abortRef.current.signal,
      });

      if (!res.body) throw new Error("No stream");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const lines = decoder.decode(value).split("\n");
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.type === "meta") {
              setMessages((prev) => prev.map((m) => (m.id === userMsg.id ? { ...m, isQuestion: data.isQuestion } : m)));
            } else if (data.type === "chunk") {
              fullText += data.text;
              setMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...m, content: fullText } : m)));
            }
          } catch {}
        }
      }

      const shouldSpeak = forceSpeak === true || (forceSpeak === undefined && !isMuted);
      if (shouldSpeak && fullText) {
        const plainText = fullText
          .replace(/```[\s\S]*?```/g, "code block omitted")
          .replace(/[#*_`]/g, "")
          .replace(/\[QUESTION_DETECTED\]/g, "")
          .slice(0, 500);

        const utterance = new SpeechSynthesisUtterance(plainText);
        utterance.rate = 1.05;
        utterance.pitch = 1;
        window.speechSynthesis.speak(utterance);
      }
    } catch (err: any) {
      if (err.name !== "AbortError") {
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: "Sorry, something went wrong. Please try again." } : m))
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [sessionId, messages, mode, resumeText, jdText, isMuted, initSession, isLoading]);

  const stopGeneration = useCallback(() => {
    abortRef.current?.abort();
    setIsLoading(false);
  }, []);

  const clearSession = useCallback(() => {
    window.speechSynthesis.cancel();
    setMessages([]);
    setSessionId(null);
    setResumeAnalysis(null);
    setResumeText(null);
    setJdText("");
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      if (!prev) window.speechSynthesis.cancel();
      return !prev;
    });
  }, []);

  const qaTranscript = messages.filter((m) => m.role === "user" && m.isQuestion);

  return {
    mode, setMode,
    sessionId, initSession,
    messages, setMessages,
    isLoading,
    resumeText, setResumeText,
    jdText, setJdText,
    resumeAnalysis, setResumeAnalysis,
    isMuted, toggleMute,
    sendMessage,
    stopGeneration,
    clearSession,
    qaTranscript,
  };
}
