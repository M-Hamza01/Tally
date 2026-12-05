import { Button } from "../ui/Button"
import TallyLogo from "./TallyLogo"

export interface BrandProps {
  onClick?: () => void
}

export function Brand({ onClick }: BrandProps) {
  return (
    <Button
      variant="ghost"
      className="brand"
      onClick={onClick}
      aria-label="Tally home"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "10px",
        padding: "4px 8px",
        textDecoration: "none",
        fontFamily: "var(--font-sans)",
      }}
    >
      <TallyLogo size={28} />
      <span
        className="brand-text"
        style={{
          display: "inline-flex",
          alignItems: "baseline",
          fontSize: "22px",
          fontWeight: 750,
          letterSpacing: "-.065em",
          color: "var(--color-ink)",
        }}
      >
        <span>Tally</span>
      </span>
    </Button>
  )
}
