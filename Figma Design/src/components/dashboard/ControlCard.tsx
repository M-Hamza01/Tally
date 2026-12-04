import { ShieldCheck } from "lucide-react"

export function ControlCard() {
  return (
    <section className="control-card">
      <ShieldCheck size={25} />
      <span className="eyebrow">DEMO CANCELLATIONS</span>
      <h3>
        Know the outcome
      </h3>
      <p>
        Tally shows which demo provider responded, when cancellation takes effect,
        and whether the request still needs attention.
      </p>
    </section>
  )
}
