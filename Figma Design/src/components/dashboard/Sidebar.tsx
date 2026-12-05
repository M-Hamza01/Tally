import {
  CirclePause,
  CreditCard,
  FlaskConical,
  LayoutDashboard,
} from "lucide-react"
import type { DashboardSection, Page } from "../../types"
import { Brand } from "../common/Brand"
import { Button } from "../ui/Button"

export interface SidebarProps {
  section: DashboardSection
  setSection: (s: DashboardSection) => void
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  activeCount: number
  onNavigate?: (p: Page) => void
}

export function Sidebar({
  section,
  setSection,
  sidebarOpen,
  setSidebarOpen,
  activeCount,
  onNavigate,
}: SidebarProps) {
  const navItems: { label: DashboardSection; icon: typeof LayoutDashboard }[] = [
    { label: "Overview", icon: LayoutDashboard },
    { label: "Subscriptions", icon: CreditCard },
    { label: "Cancellation history", icon: CirclePause },
  ]

  return (
    <>
      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <Brand
          onClick={() => {
            setSection("Overview")
            setSidebarOpen(false)
          }}
        />
        <span className="nav-label" style={{ marginTop: "24px" }}>CONTROL CENTER</span>
        <nav className="dashboard-nav">
          {navItems.map(({ label, icon: Icon }) => (
            <Button
              key={label}
              variant="ghost"
              className={section === label ? "selected" : ""}
              title={label}
              onClick={() => {
                setSection(label)
                setSidebarOpen(false)
              }}
            >
              <Icon size={18} className="nav-icon" />
              <span className="nav-label-text">{label}</span>
              {label === "Subscriptions" && (
                <span className="nav-count">{activeCount}</span>
              )}
            </Button>
          ))}
          <Button
            variant="ghost"
            title="Provider Sandboxes (Live Demo Sites)"
            onClick={() => {
              setSidebarOpen(false)
              onNavigate?.("sandbox")
            }}
            style={{
              marginTop: "4px",
              border: "1px dashed var(--color-brand-line)",
              background: "rgba(158, 232, 111, 0.04)",
            }}
          >
            <FlaskConical size={18} className="nav-icon" style={{ color: "var(--accent)" }} />
            <span className="nav-label-text">Provider Sandboxes</span>
            <span
              style={{
                marginLeft: "auto",
                fontSize: "9px",
                fontWeight: 800,
                background: "#10b981",
                color: "#ffffff",
                padding: "2px 5px",
                borderRadius: "4px",
                lineHeight: 1,
              }}
            >
              LIVE
            </span>
          </Button>
        </nav>
      </aside>
    </>
  )
}
