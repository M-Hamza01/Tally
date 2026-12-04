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
            Passive trackers leave the painful cancellation chore in your lap. Tally
            employs autonomous Vision-LLM browser agents to log in, evade retention popups,
            and complete the cancellation so you never have to deal with deceptive UI again.
          </p>
          <div className="benefit">
            <CheckCircle2 size={19} />
            <div>
              <strong>Zero Retention Maze Tolerance.</strong>
              <span>The agent navigates hidden cancel buttons and declines multi-step retention discount bribes.</span>
            </div>
          </div>
          <div className="benefit">
            <ShieldCheck size={19} />
            <div>
              <strong>Photographic DOM Verification.</strong>
              <span>Captures watermarked screenshot proof and confirmation codes for your financial records.</span>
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
