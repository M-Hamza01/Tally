import { ArrowRight, ArrowUpRight, CalendarDays } from "lucide-react"
import { seedSubscriptions } from "../../data/seedData"
import type { Page } from "../../types"
import { formatDate, money, monthly } from "../../utils/formatters"
import { AdobeLogo, NetflixLogo, SpotifyLogo } from "../common/PlatformLogos"

const sampleProviders = [
  { tone: "netflix", Logo: NetflixLogo },
  { tone: "spotify", Logo: SpotifyLogo },
  { tone: "adobe", Logo: AdobeLogo },
]

const sampleRenewals = sampleProviders.flatMap(({ tone, Logo }) => {
  const subscription = seedSubscriptions.find((item) => item.tone === tone)
  return subscription ? [{ ...subscription, Logo }] : []
})
const monthlyTotal = sampleRenewals.reduce((sum, subscription) => sum + monthly(subscription), 0)

interface LandingHeroProps {
  navigate: (page: Page) => void
  signedIn: boolean
}

export default function LandingHero({ navigate, signedIn }: LandingHeroProps) {
  return (
    <section className="tally-landing-hero tally-landing-frame" aria-labelledby="landing-title">
      <div className="tally-landing-intro">
        <h1 id="landing-title">Cancel subscriptions <em>before they renew.</em></h1>
        <p className="tally-landing-summary">Forgotten subscriptions can still charge you. Give Tally permission to cancel them for you.</p>
        <div className="tally-landing-hero-actions">
          <button className="tally-landing-primary" type="button" onClick={() => navigate("sandbox")}>
            Try the cancellation demo <ArrowUpRight size={18} aria-hidden="true" />
          </button>
          <button className="tally-landing-text-action" type="button" onClick={() => navigate("app")}>
            {signedIn ? "Open dashboard" : "Open workspace"} <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
      <section className="tally-landing-preview" aria-label="Sample Tally workspace">
        <div className="tally-landing-preview-header">
          <span><CalendarDays size={16} aria-hidden="true" /> Monthly overview</span>
          <span>Sample data</span>
        </div>
        <p className="tally-landing-preview-total">
          <strong>{money(monthlyTotal)}</strong> <span>per month</span>
        </p>
        <div className="tally-landing-preview-breakdown" aria-hidden="true">
          {sampleRenewals.map((subscription) => (
            <span key={subscription.id} style={{ flexGrow: monthly(subscription) }} />
          ))}
        </div>
        <div className="tally-landing-preview-renewals">
          <h2>Upcoming renewals</h2>
          <ul>
            {sampleRenewals.map(({ id, name, renewal, price, Logo }) => (
              <li key={id}>
                <Logo size={28} aria-hidden="true" />
                <div>
                  <strong>{name}</strong>
                  <time dateTime={renewal}>{formatDate(renewal, { month: "short", day: "numeric" })}</time>
                </div>
                <strong>{money(price)}</strong>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </section>
  )
}
