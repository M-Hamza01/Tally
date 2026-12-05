import { useState, useRef, useEffect } from "react"
import { Bell, ChevronDown, ChevronRight, LogOut, Menu } from "lucide-react"
import type { DashboardSection, Page } from "../../types"
import { Button } from "../ui/Button"
import { SpotifyLogo, AdobeLogo } from "../common/PlatformLogos"

export interface DashboardHeaderProps {
  section: DashboardSection
  onToggleSidebar: () => void
  onOpenRenewals: () => void
  onLogout: () => void
  onNavigate?: (p: Page) => void
}

export function DashboardHeader({
  section,
  onToggleSidebar,
  onOpenRenewals,
  onLogout,
  onNavigate,
}: DashboardHeaderProps) {
  const [sandboxMenuOpen, setSandboxMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setSandboxMenuOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <header className="dashboard-header">
      <div>
        <Button
          className="mobile-menu-button"
          variant="ghost"
          aria-label="Open navigation"
          onClick={onToggleSidebar}
        >
          <Menu size={20} />
        </Button>
        <span>Tally Hub</span>
        <ChevronRight size={14} />
        <strong>{section}</strong>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        {/* Live Sandboxes Dropdown */}
        <div ref={menuRef} style={{ position: "relative" }}>
          <Button
            variant="secondary"
            onClick={() => setSandboxMenuOpen(!sandboxMenuOpen)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "7px",
              fontSize: "12.5px",
              fontWeight: 650,
              padding: "6px 12px",
              borderRadius: "20px",
              background: "var(--pale)",
              borderColor: "var(--color-brand-line)",
              color: "var(--accent)",
            }}
          >
            <span
              style={{
                display: "inline-block",
                width: "7px",
                height: "7px",
                borderRadius: "50%",
                background: "#10b981",
              }}
            />
            Live Sandboxes
            <ChevronDown size={13} />
          </Button>

          {sandboxMenuOpen && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 8px)",
                right: 0,
                width: "260px",
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: "12px",
                boxShadow: "0 10px 30px rgba(0,0,0,0.12)",
                padding: "8px",
                zIndex: 100,
                display: "grid",
                gap: "4px",
              }}
            >
              <div
                style={{
                  padding: "6px 10px",
                  fontSize: "11px",
                  fontWeight: 750,
                  color: "var(--color-muted)",
                  letterSpacing: "0.5px",
                }}
              >
                INTERACTIVE TEST ENVIRONMENTS
              </div>
              <button
                onClick={() => {
                  setSandboxMenuOpen(false)
                  onNavigate?.("demo-spotify")
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "8px 10px",
                  borderRadius: "8px",
                  border: "none",
                  background: "transparent",
                  textAlign: "left",
                  cursor: "pointer",
                  width: "100%",
                }}
                onMouseOver={(e) => (e.currentTarget.style.background = "var(--color-paper)")}
                onMouseOut={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <SpotifyLogo size={20} />
                <div>
                  <strong style={{ fontSize: "13px", display: "block", color: "var(--color-ink)" }}>
                    Spotify Portal
                  </strong>
                  <span style={{ fontSize: "11.5px", color: "var(--color-muted)" }}>
                    Test Card Shield Interception
                  </span>
                </div>
              </button>

              <button
                onClick={() => {
                  setSandboxMenuOpen(false)
                  onNavigate?.("demo-adobe")
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "8px 10px",
                  borderRadius: "8px",
                  border: "none",
                  background: "transparent",
                  textAlign: "left",
                  cursor: "pointer",
                  width: "100%",
                }}
                onMouseOver={(e) => (e.currentTarget.style.background = "var(--color-paper)")}
                onMouseOut={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <AdobeLogo size={20} />
                <div>
                  <strong style={{ fontSize: "13px", display: "block", color: "var(--color-ink)" }}>
                    Adobe CC Portal
                  </strong>
                  <span style={{ fontSize: "11.5px", color: "var(--color-muted)" }}>
                    4-Step Dark Pattern Maze
                  </span>
                </div>
              </button>

              <div style={{ height: "1px", background: "var(--color-wash)", margin: "4px 0" }} />

              <button
                onClick={() => {
                  setSandboxMenuOpen(false)
                  onNavigate?.("sandbox")
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "8px 10px",
                  borderRadius: "8px",
                  border: "none",
                  background: "var(--pale)",
                  textAlign: "left",
                  cursor: "pointer",
                  width: "100%",
                }}
              >
                <span style={{ fontSize: "15px" }}>◫</span>
                <div>
                  <strong style={{ fontSize: "13px", display: "block", color: "var(--accent)" }}>
                    Side-by-Side Split View
                  </strong>
                  <span style={{ fontSize: "11.5px", color: "var(--color-muted)" }}>
                    Tally + Provider Live
                  </span>
                </div>
              </button>
            </div>
          )}
        </div>

        <Button
          variant="ghost"
          aria-label="Upcoming renewals"
          onClick={onOpenRenewals}
        >
          <Bell size={19} />
        </Button>

        <Button variant="ghost" aria-label="Sign out" title="Sign out" onClick={onLogout}>
          <LogOut size={19} />
        </Button>
      </div>
    </header>
  )
}
