import { ArrowUpRight, CalendarClock, List, Route } from "lucide-react"
import type { Page, User } from "../../types"
import FAQSection from "./FAQSection"
import LandingHeader from "./LandingHeader"
import LandingHero from "./LandingHero"
import "./landing.css"

export interface LandingProps {
  navigate: (p: Page) => void
  currentUser?: User | null
  onLogout?: () => void
}

const workflow = [
  { Icon: List, title: "Track subscriptions", description: "Keep recurring bills and monthly costs together." },
  { Icon: CalendarClock, title: "See what’s due", description: "Review upcoming renewals before they’re charged." },
  { Icon: Route, title: "Try cancelling", description: "Explore cancellation in a simulated provider account." },
]

export default function Landing({ navigate, currentUser, onLogout }: LandingProps) {
  return (
    <div className="tally-landing">
      <LandingHeader navigate={navigate} currentUser={currentUser} onLogout={onLogout} />
      <main>
        <LandingHero navigate={navigate} signedIn={Boolean(currentUser)} />
        <section className="tally-landing-workflow tally-landing-frame" id="workflow" aria-label="How Tally works">
          <ul>
            {workflow.map(({ Icon, title, description }) => (
              <li key={title}>
                <Icon size={21} strokeWidth={1.7} aria-hidden="true" />
                <div>
                  <h2>{title}</h2>
                  <p>{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <section className="tally-landing-demo tally-landing-frame" aria-labelledby="sandbox-heading">
          <div>
            <h2 id="sandbox-heading">A practice run for cancelling.</h2>
            <p>Try the Spotify and Adobe demos to see how retention offers and cancellation requests work.</p>
          </div>
          <button className="tally-landing-demo-action" type="button" onClick={() => navigate("sandbox")}>
            Open sandbox <ArrowUpRight size={17} aria-hidden="true" />
          </button>
        </section>
        <FAQSection />
      </main>
      <footer className="tally-landing-footer tally-landing-frame">
        <span>© {new Date().getFullYear()} Tally</span>
        <a href="#top">Back to top ↑</a>
      </footer>
    </div>
  )
}
