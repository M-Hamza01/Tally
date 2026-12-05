import { Terminal } from "lucide-react"

export interface TerminalLog {
  timestamp: string
  message: string
  type?: "info" | "warn" | "success" | "action"
}

export interface LiveTerminalProps {
  logs: TerminalLog[]
}

export function LiveTerminal({ logs }: LiveTerminalProps) {
  return (
    <div
      style={{
        background: "#242421",
        color: "#e9e8e2",
        borderRadius: "8px",
        padding: "14px",
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
        fontSize: "11px",
        marginTop: "14px",
        border: "1px solid #44443d",
        boxShadow: "inset 0 2px 6px rgba(0,0,0,0.3)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          borderBottom: "1px solid #44443d",
          paddingBottom: "8px",
          marginBottom: "10px",
          color: "#c1c0b5",
          fontSize: "10px",
        }}
      >
        <Terminal size={13} color="var(--color-brand)" />
        <span>Demo provider activity</span>
        <span
          style={{
            marginLeft: "auto",
            display: "inline-flex",
            alignItems: "center",
            gap: "5px",
            color: "#6ee7b7",
            fontSize: "9px",
          }}
        >
          <span
            style={{
              width: "6px",
              height: "6px",
              borderRadius: "50%",
              background: "#10b981",
              boxShadow: "0 0 8px #10b981",
            }}
          />
          LIVE
        </span>
      </div>
      <div
        style={{
          maxHeight: "130px",
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: "6px",
        }}
      >
        {logs.map((log, idx) => (
          <div key={idx} style={{ lineHeight: 1.5, display: "flex", gap: "8px" }}>
            <span style={{ color: "#a6a598", flexShrink: 0 }}>[{log.timestamp}]</span>
            <span
              style={{
                color:
                  log.type === "warn"
                    ? "#fcd34d"
                    : log.type === "success"
                      ? "#6ee7b7"
                      : log.type === "action"
                        ? "var(--color-brand-hover)"
                        : "#e9e8e2",
              }}
            >
              {log.message}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
