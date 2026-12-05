import { useEffect, useState } from "react"
import { ArrowRight, Sparkles } from "lucide-react"
import {
  getCancellationTaskApi,
  subscribeToAgentStream,
} from "../../services/api"
import type { AgentCompletedEvent, Subscription } from "../../types"
import { annualSavings, money } from "../../utils/formatters"
import { ProviderIcon } from "../common/ProviderIcon"
import { Button } from "../ui/Button"
import { Dialog } from "../ui/Dialog"
import { LiveTerminal, type TerminalLog } from "./LiveTerminal"

interface AgentExecutionModalProps {
  selected: Subscription
  onClose: () => void
  onSimulate: (subscriptionId: string) => void
  onOutcome: (subscriptionId: string, taskId: string, result: AgentCompletedEvent | null) => void
  onGoToHistory: () => void
}

export default function AgentExecutionModal({
  selected,
  onClose,
  onSimulate,
  onOutcome,
  onGoToHistory,
}: AgentExecutionModalProps) {
  const { id, name } = selected
  const taskId = selected.status === "Active" || selected.demoCancellation
    ? null : selected.latestCancellationTaskId
  const simulation = selected.demoCancellation === "restored" ? undefined : selected.demoCancellation
  const [logs, setLogs] = useState<TerminalLog[]>([])
  const [result, setResult] = useState<AgentCompletedEvent | null>(null)
  const [error, setError] = useState("")
  const [statusUnavailable, setStatusUnavailable] = useState(false)
  const [checkAttempt, setCheckAttempt] = useState(0)

  useEffect(() => {
    if (!taskId) return
    const currentTaskId = taskId
    const controller = new AbortController()
    const { signal } = controller

    function applyResult(outcome: AgentCompletedEvent) {
      if (signal.aborted) return
      setResult(outcome)
      onOutcome(id, currentTaskId, outcome)
    }

    async function recoverStatus() {
      for (let attempt = 0; attempt < 20 && !signal.aborted; attempt++) {
        try {
          const task = await getCancellationTaskApi(
            currentTaskId,
            AbortSignal.any([signal, AbortSignal.timeout(3000)]),
          )
          if (signal.aborted) return
          setLogs(task.steps.map(({ timestamp, message }) => ({ timestamp, message })))
          if (task.result) {
            applyResult(task.result)
            return
          }
          if (task.status === "failed") {
            setError(task.errorMessage || "The demo provider request failed.")
            onOutcome(id, task.taskId, null)
            return
          }
        } catch {
          if (signal.aborted) return
        }
        await new Promise((resolve) => setTimeout(resolve, 1000))
      }
      if (!signal.aborted) setStatusUnavailable(true)
    }

    const stop = subscribeToAgentStream(currentTaskId, {
      onStep: ({ timestamp, message }) => {
        setLogs((current) => [...current, { timestamp, message }])
      },
      onComplete: applyResult,
      onError: recoverStatus,
    })
    return () => {
      controller.abort()
      stop()
    }
  }, [id, taskId, onOutcome, checkAttempt])

  const confirmed = simulation === "confirmed" || result?.providerStatus === "cancelled"
  const effectiveDate = simulation ? selected.cancellationEffectiveDate : result?.effectiveDate
  const showReceipt = Boolean(simulation || result)
  const title = confirmed
    ? "Demo cancellation confirmed"
    : simulation === "scheduled" || result?.providerStatus === "cancellation_scheduled"
      ? "Demo cancellation scheduled"
      : simulation || result
        ? "Demo cancellation pending"
        : error
          ? "Demo cancellation request failed"
          : statusUnavailable
            ? "Cancellation status unavailable"
            : taskId
              ? "Waiting for the demo provider"
              : selected.status === "Active"
                ? "Review demo cancellation"
                : "Cancellation details"

  return (
    <Dialog
      open
      onOpenChange={(open) => { if (!open) onClose() }}
      title={title}
      description="This demo uses sample subscriptions and simulated outcomes."
    >
      <div className="cancel-dialog">
        <div className="cancel-sub">
          <ProviderIcon sub={selected} />
          <div>
            <strong>{name}</strong>
            <span>{money(selected.price)} per {selected.cycle === "Monthly" ? "month" : "year"}</span>
          </div>
          <span className="category-tag">{selected.category}</span>
        </div>

        {error && <p role="alert">{error}</p>}
        {!taskId && !simulation && selected.status !== "Active" && (
          <p>No demo provider task is linked to this record.</p>
        )}
        {logs.length > 0 && <LiveTerminal logs={logs} />}
        {showReceipt && (
          <>
            {result && <p>{result.message}</p>}
            <dl>
              <dt>Source</dt>
              <dd>{simulation ? "Browser simulation" : "Demo provider API"}</dd>
              {result?.providerRequestId && (
                <>
                  <dt>Provider reference</dt>
                  <dd>{result.providerRequestId}</dd>
                </>
              )}
              {effectiveDate && (
                <>
                  <dt>Effective date</dt>
                  <dd>{effectiveDate}</dd>
                </>
              )}
            </dl>
          </>
        )}
        {confirmed && (
          <div className="cancel-savings">
            <span>Projected annual savings</span>
            <strong>{money((simulation ? selected.projectedAnnualSavings : result?.projectedAnnualSavings) ?? 0)}</strong>
          </div>
        )}
        {!taskId && !simulation && selected.status === "Active" && (
          <>
            <p>Preview a cancellation for {name} in this browser.</p>
            <div className="cancel-savings">
              <span>Projected annual savings</span>
              <strong>{money(annualSavings(selected))}</strong>
            </div>
            <Button className="full-width" onClick={() => onSimulate(id)}>
              <Sparkles size={16} /> Run demo cancellation
            </Button>
          </>
        )}
        {statusUnavailable && (
          <>
            <p>The request may still be running. Check the same task for an update.</p>
            <Button onClick={() => {
              setStatusUnavailable(false)
              setLogs([])
              setCheckAttempt((attempt) => attempt + 1)
            }}>
              Check status again
            </Button>
          </>
        )}
        {confirmed && <Button onClick={onGoToHistory}>View history <ArrowRight size={16} /></Button>}
        <Button variant="ghost" className="full-width" onClick={onClose}>Close</Button>
      </div>
    </Dialog>
  )
}
