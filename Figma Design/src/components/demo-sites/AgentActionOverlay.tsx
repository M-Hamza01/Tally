import { CheckCircle2, Loader2, Sparkles } from "lucide-react"

export interface AgentActionOverlayProps {
  currentStep: number // 1 to 4
  stepMessages: string[]
  providerName: string
  onClose?: () => void
}

export function AgentActionOverlay({
  currentStep,
  stepMessages,
  providerName,
  onClose,
}: AgentActionOverlayProps) {
  const isComplete = currentStep >= 4

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "rgba(26, 26, 24, 0.5)",
        backdropFilter: "blur(3px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 500,
        padding: "20px",
      }}
    >
      <div
        style={{
          background: "var(--surface)",
          border: `1px solid ${isComplete ? "#bbf7d0" : "var(--border)"}`,
          borderRadius: "14px",
          padding: "32px",
          maxWidth: "480px",
          width: "100%",
          color: "var(--color-ink)",
          boxShadow: "0 24px 60px rgba(26, 26, 24, 0.16)",
          animation: "fadeIn 0.2s ease-out",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <div
            style={{
              width: "54px",
              height: "54px",
              borderRadius: "50%",
              background: isComplete ? "#ecfdf5" : "var(--pale)",
              color: isComplete ? "#059669" : "var(--accent)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
              border: `1px solid ${isComplete ? "#a7f3d0" : "var(--color-brand-line)"}`,
            }}
          >
            {isComplete ? <CheckCircle2 size={28} /> : <Loader2 size={28} className="animate-spin" />}
          </div>

          <h3
            style={{
              fontFamily: "var(--font-display), 'Manrope', sans-serif",
              fontSize: "20px",
              fontWeight: 750,
              margin: "0 0 6px 0",
              color: "var(--color-ink)",
            }}
          >
            {isComplete ? "Practice run complete" : `Tally Cancelling ${providerName}`}
          </h3>
          <p style={{ fontSize: "13.5px", color: "var(--color-muted)", margin: 0, lineHeight: 1.5 }}>
            {isComplete
              ? "Cancellation successfully confirmed via provider API with $0.00 penalty fees."
              : "Playing the simulated cancellation steps..."}
          </p>
        </div>

        {/* Live Step Progression */}
        <div style={{ display: "grid", gap: "10px", marginBottom: "24px" }}>
          {stepMessages.map((msg, index) => {
            const stepNum = index + 1
            const isDone = currentStep > stepNum || (isComplete && stepNum === 4)
            const isCurrent = currentStep === stepNum && !isComplete

            return (
              <div
                key={index}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "10px 14px",
                  borderRadius: "8px",
                  background: isDone
                    ? "#f0fdf4"
                    : isCurrent
                    ? "var(--pale)"
                    : "var(--color-paper)",
                  border: `1px solid ${
                    isDone
                      ? "#bbf7d0"
                      : isCurrent
                      ? "var(--accent)"
                      : "var(--border)"
                  }`,
                  fontSize: "13px",
                  transition: "all 0.2s ease",
                }}
              >
                <div style={{ flexShrink: 0 }}>
                  {isDone ? (
                    <CheckCircle2 size={16} color="#059669" />
                  ) : isCurrent ? (
                    <Loader2 size={16} color="var(--accent)" className="animate-spin" />
                  ) : (
                    <span style={{ fontSize: "11px", color: "var(--color-muted)", fontWeight: 700 }}>
                      {stepNum}
                    </span>
                  )}
                </div>

                <span
                  style={{
                    color: isDone ? "#166534" : isCurrent ? "var(--color-ink)" : "var(--color-muted)",
                    fontWeight: isCurrent ? 650 : 500,
                  }}
                >
                  {msg}
                </span>
              </div>
            )
          })}
        </div>

        {isComplete && (
          <button
            onClick={onClose}
            style={{
              width: "100%",
              background: "var(--color-brand)",
              color: "var(--color-ink)",
              border: "none",
              padding: "12px",
              borderRadius: "8px",
              fontWeight: 700,
              fontSize: "14px",
              cursor: "pointer",
              transition: "background 0.15s",
            }}
            onMouseOver={(e) => (e.currentTarget.style.background = "var(--color-brand-hover)")}
            onMouseOut={(e) => (e.currentTarget.style.background = "var(--color-brand)")}
          >
            Done • View Cancelled State on Site
          </button>
        )}
      </div>
    </div>
  )
}
