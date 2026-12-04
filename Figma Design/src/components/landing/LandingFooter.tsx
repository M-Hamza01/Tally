import { ArrowUpRight } from "lucide-react"
import { Brand } from "../common/Brand"

export function LandingFooter() {
  return (
    <footer className="site-footer">
      <Brand onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />
      <span>Subscription tracking and cancellation.</span>
      <span>© {new Date().getFullYear()} Tally · Hackathon Edition</span>
      <a href="#questions">
        Questions? View FAQs <ArrowUpRight size={14} />
      </a>
    </footer>
  )
}
