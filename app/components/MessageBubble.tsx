"use client";

import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import type { ChatMessage } from "@/app/hooks/useAppState";
import { useState } from "react";

interface MessageProps {
  message: ChatMessage;
  isStreaming?: boolean;
}

export default function MessageBubble({ message, isStreaming }: MessageProps) {
  const isUser = message.role === "user";
  const content = message.content.replace(/\[QUESTION_DETECTED\]/gi, "");

  return (
    <div className={`flex gap-3 msg-enter ${isUser ? "flex-row-reverse self-end" : ""}`}
      style={{ maxWidth: "92%", alignSelf: isUser ? "flex-end" : "flex-start" }}>
      <div style={{
        width: 30, height: 30, borderRadius: 8, flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: isUser ? "var(--surface2)" : "linear-gradient(135deg, var(--accent), #A78BFA)",
        border: isUser ? "1px solid var(--border)" : "none",
        fontSize: 13, fontWeight: 600, fontFamily: "Syne, sans-serif",
        color: isUser ? "var(--muted)" : "#fff",
      }}>
        {isUser ? <i className="ti ti-user" style={{ fontSize: 14 }} /> : "CI"}
      </div>

      <div style={{
        padding: "12px 16px", borderRadius: 12,
        background: isUser ? "rgba(124,111,255,0.18)" : "var(--surface)",
        border: isUser ? "1px solid rgba(124,111,255,0.3)" : "1px solid var(--border)",
        borderTopLeftRadius: isUser ? 12 : 4,
        borderTopRightRadius: isUser ? 4 : 12,
        maxWidth: 560, width: "100%", fontSize: 13.5, lineHeight: 1.65, color: "var(--text)", wordBreak: "break-word",
      }}>
        {message.isQuestion && (
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 5,
            background: "rgba(78,255,160,0.1)", border: "1px solid rgba(78,255,160,0.25)",
            color: "var(--accent2)", fontSize: 10, fontWeight: 600,
            padding: "2px 8px", borderRadius: 20, marginBottom: 8,
            letterSpacing: 0.5, textTransform: "uppercase",
          }}>
            <i className="ti ti-alert-circle" style={{ fontSize: 12 }} />
            Question detected
          </div>
        )}

        {isUser ? (
          <p style={{ margin: 0 }}>{content}</p>
        ) : (
          <div className="markdown-body">
            <ReactMarkdown
              components={{
                code({ node, inline, className, children, ...props }: any) {
                  const match = /language-(\w+)/.exec(className || "");
                  const lang = match?.[1] ?? "text";
                  const code = String(children).replace(/\n$/, "");
                  if (inline) {
                    return (
                      <code style={{
                        background: "rgba(124,111,255,0.15)", color: "var(--accent2)",
                        padding: "1px 6px", borderRadius: 4,
                        fontFamily: "DM Mono, monospace", fontSize: "0.88em",
                      }}>{children}</code>
                    );
                  }
                  return <CodeBlock code={code} lang={lang} />;
                },
                p: ({ children }) => <p style={{ margin: "0 0 8px", lineHeight: 1.65 }}>{children}</p>,
                ul: ({ children }) => <ul style={{ paddingLeft: 18, margin: "8px 0" }}>{children}</ul>,
                ol: ({ children }) => <ol style={{ paddingLeft: 18, margin: "8px 0" }}>{children}</ol>,
                li: ({ children }) => <li style={{ marginBottom: 4 }}>{children}</li>,
                strong: ({ children }) => <strong style={{ color: "var(--text)", fontWeight: 600 }}>{children}</strong>,
                h1: ({ children }) => <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 17, fontWeight: 700, margin: "12px 0 6px" }}>{children}</h1>,
                h2: ({ children }) => <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: 15, fontWeight: 700, margin: "10px 0 5px" }}>{children}</h2>,
                h3: ({ children }) => <h3 style={{ fontSize: 13.5, fontWeight: 600, margin: "8px 0 4px", color: "var(--accent)" }}>{children}</h3>,
                blockquote: ({ children }) => (
                  <blockquote style={{ borderLeft: "3px solid var(--accent)", paddingLeft: 12, margin: "8px 0", color: "var(--muted)", fontStyle: "italic" }}>
                    {children}
                  </blockquote>
                ),
              }}
            >
              {content}
            </ReactMarkdown>
            {isStreaming && (
              <span style={{
                display: "inline-block", width: 8, height: 14, background: "var(--accent)",
                borderRadius: 2, marginLeft: 2, animation: "blink 1s step-end infinite", verticalAlign: "middle",
              }} />
            )}
          </div>
        )}
      </div>

      <style>{`
        .markdown-body { font-size: 13.5px; overflow-x: auto; }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
      `}</style>
    </div>
  );
}

function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ borderRadius: 10, overflow: "hidden", margin: "10px 0", border: "1px solid var(--border)", maxWidth: "100%" }}>
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "6px 14px", background: "var(--surface2)", borderBottom: "1px solid var(--border)",
      }}>
        <span style={{ color: "var(--accent2)", fontFamily: "DM Mono, monospace", fontSize: 11, fontWeight: 500 }}>{lang}</span>
        <button onClick={copy} style={{
          background: "none", border: "none", cursor: "pointer",
          color: copied ? "var(--accent2)" : "var(--muted)",
          fontSize: 12, display: "flex", alignItems: "center", gap: 4,
        }}>
          <i className={`ti ${copied ? "ti-check" : "ti-copy"}`} style={{ fontSize: 13 }} />
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <SyntaxHighlighter
        language={lang}
        style={vscDarkPlus}
        customStyle={{ margin: 0, padding: "14px 16px", background: "#0D0D16", fontSize: 12.5, lineHeight: 1.7, fontFamily: "DM Mono, monospace" }}
        wrapLongLines
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}
