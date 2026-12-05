import { ReactNode } from "react"
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  RotateCw,
  Sparkles,
} from "lucide-react"
import { Brand } from "../common/Brand"

export interface BrowserWindowFrameProps {
  url: string
  title: string
  provider: "spotify" | "adobe"
  onRunAgent: () => void
  isAgentRunning?: boolean
  isCancelled?: boolean
  onBackToHub: () => void
  onSwitchProvider?: () => void
  children: ReactNode
}

export function BrowserWindowFrame({
  url,
  title,
  provider,
  onRunAgent,
  isAgentRunning,
  isCancelled,
  onBackToHub,
  onSwitchProvider,
  children,
}: BrowserWindowFrameProps) {
  const otherProviderName = provider === "spotify" ? "Adobe CC" : "Spotify"

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        background: "var(--color-paper)",
        color: "var(--color-ink)",
        fontFamily: "var(--font-sans), 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      {/* 1. Tally Clean Top Navigation Bar */}
      <header
        style={{
          background: "var(--surface)",
          borderBottom: "1px solid var(--color-line)",
          padding: "0 28px",
          height: "64px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          zIndex: 100,
          boxShadow: "0 1px 3px rgba(26, 26, 24, 0.03)",
        }}
      >
        {/* Left: Tally Brand & Back Link */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <Brand onClick={onBackToHub} />

          <div style={{ width: "1px", height: "20px", background: "var(--border)" }} />

          <button
            onClick={onBackToHub}
            style={{
              background: "transparent",
              border: "none",
              color: "var(--color-muted)",
              fontSize: "13px",
              fontWeight: 550,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "6px 8px",
              borderRadius: "6px",
              transition: "color 0.15s, background 0.15s",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.color = "var(--color-ink)"
              e.currentTarget.style.background = "var(--pale)"
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.color = "var(--color-muted)"
              e.currentTarget.style.background = "transparent"
            }}
          >
            <ArrowLeft size={14} /> Back to Dashboard
          </button>
        </div>

        {/* Center: Minimal Environment Tag */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "7px",
            background: "var(--pale)",
            border: "1px solid var(--color-brand-line)",
            padding: "5px 14px",
            borderRadius: "20px",
            fontSize: "12px",
            fontWeight: 600,
            color: "var(--accent)",
          }}
        >
          <span
            style={{
              width: "7px",
              height: "7px",
              borderRadius: "50%",
              background: "var(--accent)",
              display: "inline-block",
            }}
          />
          <span>Simulated Environment: {provider === "spotify" ? "Spotify Premium" : "Adobe Creative Cloud"}</span>
        </div>

        {/* Right: Tally Controls (Clean & Uncluttered) */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {/* Autonomous Cancellation Agent Button */}
          <button
            onClick={onRunAgent}
            disabled={isAgentRunning || isCancelled}
            style={{
              background: isCancelled ? "var(--color-wash)" : "var(--color-brand)",
              color: isCancelled ? "var(--color-muted)" : "var(--color-ink)",
              border: isCancelled ? "1px solid var(--border)" : "none",
              padding: "8px 16px",
              borderRadius: "7px",
              fontSize: "13px",
              fontWeight: 600,
              cursor: isAgentRunning || isCancelled ? "default" : "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              transition: "background 0.15s",
            }}
            onMouseOver={(e) => {
              if (!isCancelled && !isAgentRunning) {
                e.currentTarget.style.background = "var(--color-brand-hover)"
              }
            }}
            onMouseOut={(e) => {
              if (!isCancelled && !isAgentRunning) {
                e.currentTarget.style.background = "var(--color-brand)"
              }
            }}
            title="Deploy Tally browser agent to cancel this subscription"
          >
            <Sparkles size={14} />
            <span>
              {isCancelled
                ? "Simulated cancellation complete"
                : isAgentRunning
                ? "Agent Running..."
                : "⚡ Auto-Cancel with AI"}
            </span>
          </button>

          {/* Switch to other provider demo */}
          {onSwitchProvider && (
            <button
              onClick={onSwitchProvider}
              style={{
                background: "var(--surface)",
                border: "1px solid var(--color-line)",
                color: "var(--color-ink)",
                padding: "7px 12px",
                borderRadius: "7px",
                fontSize: "12px",
                fontWeight: 550,
                cursor: "pointer",
                transition: "background 0.15s",
              }}
              onMouseOver={(e) => (e.currentTarget.style.background = "var(--color-paper)")}
              onMouseOut={(e) => (e.currentTarget.style.background = "var(--surface)")}
            >
              Switch to {otherProviderName} →
            </button>
          )}
        </div>
      </header>

      {/* 2. Realistic Desktop Browser Frame */}
      <div
        style={{
          margin: "24px auto 48px",
          maxWidth: "1160px",
          width: "calc(100% - 48px)",
          borderRadius: "12px",
          overflow: "hidden",
          border: "1px solid var(--color-line)",
          boxShadow: "0 10px 32px rgba(26, 26, 24, 0.08)",
          background: provider === "spotify" ? "#121212" : "#ffffff",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Browser Top Window Chrome */}
        <div
          style={{
            background: "var(--surface)",
            borderBottom: "1px solid var(--color-line)",
            padding: "9px 16px",
            display: "flex",
            alignItems: "center",
            gap: "14px",
          }}
        >
          {/* Mac-style Window Controls */}
          <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
            <span style={{ width: "11px", height: "11px", borderRadius: "50%", background: "#ff5f56", display: "inline-block" }} />
            <span style={{ width: "11px", height: "11px", borderRadius: "50%", background: "#ffbd2e", display: "inline-block" }} />
            <span style={{ width: "11px", height: "11px", borderRadius: "50%", background: "#27c93f", display: "inline-block" }} />
          </div>

          {/* Navigation Controls */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--color-muted)" }}>
            <ArrowLeft size={13} style={{ cursor: "pointer" }} />
            <ArrowRight size={13} style={{ cursor: "pointer", opacity: 0.4 }} />
            <RotateCw size={12} style={{ cursor: "pointer", marginLeft: "2px" }} />
          </div>

          {/* Realistic Address Bar */}
          <div
            style={{
              flex: 1,
              maxWidth: "680px",
              background: "var(--color-paper)",
              border: "1px solid var(--border)",
              borderRadius: "7px",
              padding: "5px 14px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "12.5px",
              color: "var(--color-ink)",
              margin: "0 auto",
            }}
          >
            <Lock size={12} color="var(--accent)" />
            <span style={{ color: "var(--color-ink)", fontWeight: 550 }}>{url}</span>
            <span style={{ marginLeft: "auto", fontSize: "11px", color: "var(--color-muted)" }}>
              SSL Secured
            </span>
          </div>

          <div style={{ width: "50px" }} />
        </div>

        {/* Browser Web Content Container */}
        <div style={{ flex: 1, position: "relative" }}>
          {children}
        </div>
      </div>
    </div>
  )
}
