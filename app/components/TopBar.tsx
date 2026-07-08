"use client";

import { getBrowserClient } from "@/app/lib/browser-client";
import { useRouter } from "next/navigation";
import type { AppMode } from "@/app/lib/supabase";

interface TopBarProps {
  mode: AppMode;
  isMuted: boolean;
  onToggleMute: () => void;
  onClear: () => void;
  onExport: () => void;
  isLive: boolean;
  onToggleLeftSidebar: () => void;
  onToggleRightSidebar: () => void;
}

const modeLabels: Record<AppMode, string> = {
  general: "General Chat",
  interview: "Interview Session",
  domain: "Domain Q&A",
};

export default function TopBar({
  mode, isMuted, onToggleMute, onClear, onExport, isLive,
  onToggleLeftSidebar, onToggleRightSidebar,
}: TopBarProps) {
  const supabase = getBrowserClient();
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <div style={{ borderBottom: "1px solid var(--border)", padding: "12px 14px" }} className="flex items-center justify-between flex-shrink-0">
      <div className="flex items-center gap-2" style={{ minWidth: 0 }}>
        {/* Hamburger — toggles left sidebar, always visible */}
        <IconBtn onClick={onToggleLeftSidebar} title="Toggle menu" icon="ti-menu-2" />

        <span style={{
          fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 14,
          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
        }}>
          {modeLabels[mode]}
        </span>

        {isLive && (
          <div className="hide-xs" style={{
            background: "rgba(78,255,160,0.15)", color: "var(--accent2)",
            border: "1px solid rgba(78,255,160,0.3)", padding: "3px 10px", borderRadius: 20,
            fontSize: 11, fontWeight: 500, display: "flex", alignItems: "center", gap: 5, flexShrink: 0,
          }}>
            <span className="pulse-dot" style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--accent2)", display: "inline-block" }} />
            Live
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5" style={{ flexShrink: 0 }}>
        <IconBtn onClick={onToggleMute} title={isMuted ? "Unmute AI voice" : "Mute AI voice"} icon={isMuted ? "ti-volume-off" : "ti-volume"} active={isMuted} activeColor="var(--danger)" activeBg="rgba(255,91,107,0.15)" activeBorder="rgba(255,91,107,0.4)" />
        <IconBtn onClick={onExport} title="Download transcript" icon="ti-download" className="hide-xs" />
        <IconBtn onClick={onClear} title="Clear session" icon="ti-trash" danger className="hide-xs" />
        <div className="hide-xs" style={{ width: 1, height: 20, background: "var(--border)", margin: "0 2px" }} />
        <IconBtn onClick={handleLogout} title="Sign out" icon="ti-logout" danger className="hide-xs" />

        {/* Right panel toggle — always visible, relevant on all screen sizes */}
        <IconBtn onClick={onToggleRightSidebar} title="Toggle Q&A transcript" icon="ti-layout-sidebar-right" />
      </div>

      <style>{`
        @media (max-width: 480px) { .hide-xs { display: none; } }
      `}</style>
    </div>
  );
}

function IconBtn({
  onClick, title, icon, danger = false, active = false, activeColor, activeBg, activeBorder, className = "",
}: {
  onClick: () => void; title: string; icon: string; danger?: boolean;
  active?: boolean; activeColor?: string; activeBg?: string; activeBorder?: string; className?: string;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={className}
      style={{
        width: 34, height: 34, borderRadius: 8, flexShrink: 0,
        background: active ? (activeBg ?? "transparent") : "var(--surface)",
        border: `1px solid ${active ? (activeBorder ?? "var(--border)") : "var(--border)"}`,
        cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 15, color: active ? (activeColor ?? "var(--text)") : "var(--muted)",
      }}
    >
      <i className={`ti ${icon}`} />
    </button>
  );
}
