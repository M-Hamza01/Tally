import { useEffect, useRef } from "react"
import { ArrowUpRight, ChevronDown, LayoutDashboard, LogOut } from "lucide-react"
import type { Page, User } from "../../types"
import TallyLogo from "../common/TallyLogo"

interface LandingHeaderProps {
  navigate: (page: Page) => void
  currentUser?: User | null
  onLogout?: () => void
}

export default function LandingHeader({ navigate, currentUser, onLogout }: LandingHeaderProps) {
  const account = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    if (!currentUser) return

    function closeOutside(event: PointerEvent) {
      if (account.current?.open && event.target instanceof Node && !account.current.contains(event.target)) {
        account.current.open = false
      }
    }

    document.addEventListener("pointerdown", closeOutside)
    return () => document.removeEventListener("pointerdown", closeOutside)
  }, [currentUser])

  return (
    <header className="tally-landing-nav tally-landing-frame" id="top">
      <a className="tally-landing-wordmark" href="#top" aria-label="Tally home">
        <TallyLogo size={28} />
        Tally
      </a>
      <nav className="tally-landing-nav-links" aria-label="Explore Tally">
        <a href="#workflow">How it works</a>
        <button type="button" onClick={() => navigate("sandbox")}>Sandbox</button>
        <a href="#questions">FAQ</a>
      </nav>
      <div className="tally-landing-nav-actions">
        {currentUser ? (
          <>
            <button className="tally-landing-nav-cta" type="button" onClick={() => navigate("app")}>
              Dashboard <ArrowUpRight size={15} aria-hidden="true" />
            </button>
            <details
              className="tally-landing-account"
              ref={account}
              onKeyDown={(event) => {
                if (event.key !== "Escape" || !event.currentTarget.open) return
                event.currentTarget.open = false
                event.currentTarget.querySelector("summary")?.focus()
              }}
            >
              <summary aria-label="Account menu">
                {currentUser.avatar ? (
                  <img src={currentUser.avatar} alt="" referrerPolicy="no-referrer" />
                ) : (
                  <span>{currentUser.name.charAt(0).toUpperCase() || "U"}</span>
                )}
                <ChevronDown size={14} aria-hidden="true" />
              </summary>
              <div className="tally-landing-account-panel">
                <strong>{currentUser.name}</strong>
                <p>{currentUser.email}</p>
                <button type="button" onClick={() => navigate("app")}>
                  <LayoutDashboard size={16} aria-hidden="true" /> Open dashboard
                </button>
                {onLogout && <button type="button" onClick={onLogout}>
                  <LogOut size={16} aria-hidden="true" /> Sign out
                </button>}
              </div>
            </details>
          </>
        ) : (
          <>
            <button className="tally-landing-login" type="button" onClick={() => navigate("login")}>Log in</button>
            <button className="tally-landing-nav-cta" type="button" onClick={() => navigate("signup")}>
              Sign up <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </header>
  )
}
