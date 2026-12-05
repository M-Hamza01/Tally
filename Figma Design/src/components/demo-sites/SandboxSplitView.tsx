import { useState } from "react"
import {
  ArrowLeft,
  Lock,
  Maximize2,
  Sparkles,
} from "lucide-react"
import type { Page, Subscription } from "../../types"
import { SpotifyDemoPortal } from "./SpotifyDemoPortal"
import { AdobeDemoPortal } from "./AdobeDemoPortal"
import { seedSubscriptions } from "../../data/seedData"
import { SpotifyLogo, AdobeLogo } from "../common/PlatformLogos"
import { Brand } from "../common/Brand"

export interface SandboxSplitViewProps {
  onNavigate: (page: Page) => void
}

export function SandboxSplitView({
  onNavigate,
}: SandboxSplitViewProps) {
  const [subscriptions, setSubscriptions] = useState(seedSubscriptions)
  const [activeProvider, setActiveProvider] = useState<"spotify" | "adobe">("spotify")
  const [logEvents, setLogEvents] = useState<
    { id: string; time: string; msg: string; type: "sandbox" | "agent" }[]
  >([
    {
      id: "1",
      time: "Initial",
      msg: "Cancellation sandbox opened.",
      type: "sandbox",
    },
  ])

  // Use sample accounts independent of the workspace
  const targetSub = subscriptions.find((s) =>
    activeProvider === "spotify"
      ? s.provider === "spotify" || s.name.toLowerCase().includes("spotify")
      : s.provider === "adobe" || s.name.toLowerCase().includes("adobe"),
  )

  function addLog(msg: string, type: "sandbox" | "agent") {
    setLogEvents((prev) => [
      {
        id: `log_${Date.now()}_${Math.random()}`,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
        msg,
        type,
      },
      ...prev.slice(0, 7),
    ])
  }

  function updatePracticeSubscription(subscription: Subscription) {
    setSubscriptions((items) => items.map((item) => item.id === subscription.id ? subscription : item))
    addLog(`Simulated cancellation completed for ${subscription.name}.`, "agent")
  }

  function handlePracticeCancellation() {
    if (!targetSub || targetSub.status === "Cancelled") return
    updatePracticeSubscription({ ...targetSub, status: "Cancelled" })
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "var(--color-paper)",
        color: "var(--color-ink)",
        fontFamily: "var(--font-sans), 'DM Sans', -apple-system, sans-serif",
      }}
    >
      {/* Split View Header */}
      <header
        style={{
          background: "var(--surface)",
          borderBottom: "1px solid var(--color-line)",
          padding: "0 28px",
          height: "64px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "14px",
          zIndex: 50,
          boxShadow: "0 1px 3px rgba(26, 26, 24, 0.03)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <Brand onClick={() => onNavigate("app")} />

          <div style={{ width: "1px", height: "20px", background: "var(--border)" }} />

          <span style={{ fontSize: "13px", color: "var(--color-muted)", fontWeight: 550 }}>
            Side-by-Side Sandbox
          </span>
        </div>

        {/* Center: Provider Switcher Tabs (Tally Styled) */}
        <div
          style={{
            display: "flex",
            background: "var(--color-wash)",
            padding: "3px",
            borderRadius: "8px",
            border: "1px solid var(--border)",
            gap: "4px",
          }}
        >
          <button
            onClick={() => {
              setActiveProvider("spotify")
              addLog("Switched active sandbox to Spotify Premium ($10.99/mo).", "sandbox")
            }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "7px",
              padding: "6px 14px",
              borderRadius: "6px",
              border: "none",
              fontSize: "12.5px",
              fontWeight: 600,
              cursor: "pointer",
              background: activeProvider === "spotify" ? "var(--color-brand)" : "transparent",
              color: activeProvider === "spotify" ? "var(--color-ink)" : "var(--color-muted)",
              transition: "all 0.15s",
            }}
          >
            <SpotifyLogo size={15} /> Spotify Demo ($10.99)
          </button>

          <button
            onClick={() => {
              setActiveProvider("adobe")
              addLog("Switched active sandbox to Adobe CC ($59.99/mo).", "sandbox")
            }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "7px",
              padding: "6px 14px",
              borderRadius: "6px",
              border: "none",
              fontSize: "12.5px",
              fontWeight: 600,
              cursor: "pointer",
              background: activeProvider === "adobe" ? "var(--color-brand)" : "transparent",
              color: activeProvider === "adobe" ? "var(--color-ink)" : "var(--color-muted)",
              transition: "all 0.15s",
            }}
          >
            <AdobeLogo size={15} /> Adobe CC Demo ($59.99)
          </button>
        </div>

        {/* Right: Fullscreen Provider & Return buttons */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <button
            onClick={() =>
              onNavigate(activeProvider === "spotify" ? "demo-spotify" : "demo-adobe")
            }
            style={{
              background: "var(--surface)",
              border: "1px solid var(--color-line)",
              color: "var(--color-ink)",
              padding: "7px 12px",
              borderRadius: "7px",
              fontSize: "12px",
              fontWeight: 550,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "5px",
            }}
          >
            <Maximize2 size={13} /> Full Window View
          </button>

          <button
            onClick={() => onNavigate("app")}
            style={{
              background: "var(--color-brand)",
              border: "none",
              color: "var(--color-ink)",
              padding: "7px 14px",
              borderRadius: "7px",
              fontSize: "12.5px",
              fontWeight: 600,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
            onMouseOver={(e) => (e.currentTarget.style.background = "var(--color-brand-hover)")}
            onMouseOut={(e) => (e.currentTarget.style.background = "var(--color-brand)")}
          >
            <ArrowLeft size={13} /> Back to Dashboard
          </button>
        </div>
      </header>

      {/* Split Container */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "420px 1fr",
          flex: 1,
          overflow: "hidden",
        }}
      >
        {/* Left Pane: Tally Active Defense Panel */}
        <div
          style={{
            background: "var(--surface)",
            borderRight: "1px solid var(--color-line)",
            padding: "24px",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: "20px",
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
              <span
                style={{
                  background: "var(--pale)",
                  border: "1px solid var(--color-brand-line)",
                  color: "var(--accent)",
                  fontSize: "11px",
                  fontWeight: 700,
                  padding: "2px 8px",
                  borderRadius: "20px",
                }}
              >
                TALLY SANDBOX
              </span>
            </div>
            <h2
              style={{
                fontSize: "19px",
                fontWeight: 750,
                margin: "0 0 4px 0",
                color: "var(--color-ink)",
                fontFamily: "var(--font-display), 'Manrope', sans-serif",
              }}
            >
              Cancellation practice
            </h2>
            <p style={{ color: "var(--color-muted)", fontSize: "13px", margin: 0, lineHeight: 1.5 }}>
              Practice with sample accounts. Changes stay in the sandbox.
            </p>
          </div>

          {/* Autonomous Cancellation Trigger Card */}
          <div
            style={{
              background: "var(--color-paper)",
              borderRadius: "10px",
              border: "1px solid var(--color-line)",
              padding: "18px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "12px",
              }}
            >
              <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--color-muted)", letterSpacing: "0.5px" }}>
                TARGET SUBSCRIPTION
              </span>
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  padding: "2px 8px",
                  borderRadius: "12px",
                  background: targetSub?.status === "Cancelled" ? "#fef2f2" : "#f0fdf4",
                  color: targetSub?.status === "Cancelled" ? "#b91c1c" : "#166534",
                  border: `1px solid ${targetSub?.status === "Cancelled" ? "#fecaca" : "#bbf7d0"}`,
                }}
              >
                {targetSub?.status === "Cancelled" ? "CANCELLED" : "ACTIVE"}
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
              {activeProvider === "spotify" ? <SpotifyLogo size={22} /> : <AdobeLogo size={22} />}
              <div>
                <strong style={{ fontSize: "14.5px", display: "block", color: "var(--color-ink)" }}>
                  {targetSub?.name || (activeProvider === "spotify" ? "Spotify" : "Adobe CC")}
                </strong>
                <span style={{ fontSize: "12px", color: "var(--color-muted)" }}>
                  ${targetSub?.price || (activeProvider === "spotify" ? 10.99 : 59.99)}/mo
                </span>
              </div>
            </div>

            <button
              onClick={handlePracticeCancellation}
              disabled={targetSub?.status === "Cancelled"}
              style={{
                width: "100%",
                background:
                  targetSub?.status === "Cancelled"
                    ? "var(--border)"
                    : "var(--color-brand)",
                color: targetSub?.status === "Cancelled" ? "var(--color-muted)" : "var(--color-ink)",
                border: "none",
                padding: "10px 14px",
                borderRadius: "7px",
                fontSize: "13px",
                fontWeight: 650,
                cursor: targetSub?.status === "Cancelled" ? "default" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
              }}
              onMouseOver={(e) => {
                if (targetSub?.status !== "Cancelled") {
                  e.currentTarget.style.background = "var(--color-brand-hover)"
                }
              }}
              onMouseOut={(e) => {
                if (targetSub?.status !== "Cancelled") {
                  e.currentTarget.style.background = "var(--color-brand)"
                }
              }}
            >
              <Sparkles size={14} />
              {targetSub?.status === "Cancelled"
                ? "Practice run complete"
                : `⚡ Auto-Cancel ${targetSub?.name || "Service"}`}
            </button>
          </div>

          {/* Real-Time Sandbox Activity Log */}
          <div
            style={{
              background: "var(--color-paper)",
              borderRadius: "10px",
              border: "1px solid var(--color-line)",
              padding: "16px",
              flex: 1,
            }}
          >
            <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--color-muted)", display: "block", marginBottom: "10px", letterSpacing: "0.5px" }}>
              REAL-TIME EVENT STREAM
            </span>

            <div style={{ display: "grid", gap: "8px" }}>
              {logEvents.map((e) => (
                <div
                  key={e.id}
                  style={{
                    background: "var(--surface)",
                    padding: "8px 12px",
                    borderRadius: "6px",
                    fontSize: "12px",
                    border: "1px solid var(--border)",
                    borderLeft: `3px solid ${
                      e.type === "agent" ? "var(--accent)" : "#3b82f6"
                    }`,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", color: "var(--color-muted)", fontSize: "10.5px" }}>
                    <span style={{ fontWeight: 650 }}>{e.type.toUpperCase()}</span>
                    <span>{e.time}</span>
                  </div>
                  <span style={{ color: "var(--color-ink)", display: "block", marginTop: "2px" }}>
                    {e.msg}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Pane: Live Provider Portal (Spotify or Adobe) */}
        <div
          style={{
            background: activeProvider === "spotify" ? "#121212" : "#f8f9fa",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Mini Browser Bar */}
          <div
            style={{
              background: "var(--surface)",
              borderBottom: "1px solid var(--color-line)",
              padding: "8px 16px",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontSize: "12px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#ff5f56", display: "inline-block" }} />
              <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#ffbd2e", display: "inline-block" }} />
              <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#27c93f", display: "inline-block" }} />
            </div>

            <div
              style={{
                flex: 1,
                background: "var(--color-paper)",
                border: "1px solid var(--border)",
                borderRadius: "6px",
                padding: "4px 12px",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "11.5px",
                color: "var(--color-ink)",
                fontWeight: 550,
              }}
            >
              <Lock size={11} color="var(--accent)" />
              <span>
                {activeProvider === "spotify"
                  ? "https://accounts.spotify.com/en/account/overview"
                  : "https://account.adobe.com/plans"}
              </span>
            </div>
          </div>

          {activeProvider === "spotify" ? (
            <SpotifyDemoPortal
              embedded={true}
              onNavigate={onNavigate}
              currentSubscription={targetSub}
              onSubscriptionUpdated={updatePracticeSubscription}
            />
          ) : (
            <AdobeDemoPortal
              embedded={true}
              onNavigate={onNavigate}
              currentSubscription={targetSub}
              onSubscriptionUpdated={updatePracticeSubscription}
            />
          )}
        </div>
      </div>
    </div>
  )
}
