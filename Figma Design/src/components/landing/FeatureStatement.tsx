import { ArrowUpRight, CheckCircle2, ShieldCheck } from "lucide-react"
import type { Page } from "../../types"
import { Button } from "../ui/Button"
import { DimensionalSlashedCard3D } from "./DimensionalSlashedCard3D"

export interface FeatureStatementProps {
  navigate: (p: Page) => void
}

export function FeatureStatement({ navigate }: FeatureStatementProps) {
  return (
    <section className="features-showcase" id="features">
      {/* 1. Autonomous AI Cancellation Section */}
      <div className="statement-section">
        <div className="statement-art">
          <DimensionalSlashedCard3D />
          <span className="art-note">
            Keep your money
            <br />
            <em>where it belongs.</em>
          </span>
          <span className="art-star">✳</span>
        </div>
        <div className="statement-copy">
          <span className="eyebrow">
            AUTONOMOUS AGENT EXECUTION
          </span>
          <h2>
            Traditional apps just track.
            <br />
            Tally
            <br />
            <span>takes action.</span>
          </h2>
          <p>
            Explore how cancellation works in Tally's provider sandbox. Try a retention
            flow and see how the dashboard reports the outcome of a demo provider request.
          </p>
          <div className="benefit">
            <CheckCircle2 size={19} />
            <div>
              <strong>Interactive cancellation demos</strong>
              <span>Explore retention offers and cancellation steps in simulated provider portals.</span>
            </div>
          </div>
          <div className="benefit">
            <ShieldCheck size={19} />
            <div>
              <strong>Provider references</strong>
              <span>See the reported status, request reference, and effective date when available.</span>
            </div>
          </div>
          <Button variant="secondary" onClick={() => navigate("app")}>
            Slay My Subscriptions <ArrowUpRight size={17} />
          </Button>
        </div>
      </div>

    </section>
  )
}
