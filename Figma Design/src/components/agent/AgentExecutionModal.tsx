import { useEffect, useState } from "react"
import { ArrowRight, Sparkles } from "lucide-react"
import {
  getCancellationTaskApi,
  startCancellationAgentApi,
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
  onQueued: (subscriptionId: string, taskId: string) => void
  onOutcome: (subscriptionId: string, taskId: string, result: AgentCompletedEvent | null) => void
  onGoToHistory: () => void
}

export default function AgentExecutionModal({
  selected,
  onClose,
  onQueued,
  onOutcome,
  onGoToHistory,
}: AgentExecutionModalProps) {
  const { id, name } = selected
  const [taskId, setTaskId] = useState(
    selected.status === "Active" ? null : selected.latestCancellationTaskId ?? null,
  )
  const [submitting, setSubmitting] = useState(false)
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

  async function submitCancellation() {
    setError("")
    setSubmitting(true)
    try {
      const response = await startCancellationAgentApi(id, selected.provider ?? "generic")
      onQueued(id, response.taskId)
      setTaskId(response.taskId)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not send the demo cancellation request.")
    } finally {
      setSubmitting(false)
    }
  }

  const confirmed = result?.providerStatus === "cancelled"
  const title = confirmed
    ? "Demo cancellation confirmed"
    : result?.providerStatus === "cancellation_scheduled"
      ? "Demo cancellation scheduled"
      : result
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
      description="This workflow uses simulated provider accounts."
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
        {!taskId && selected.status !== "Active" && (
          <p>No demo provider task is linked to this record.</p>
        )}
        {logs.length > 0 && <LiveTerminal logs={logs} />}
        {result && (
          <>
            <p>{result.message}</p>
            <dl>
              <dt>Source</dt>
              <dd>Demo provider API</dd>
              {result.providerRequestId && (
                <>
                  <dt>Provider reference</dt>
                  <dd>{result.providerRequestId}</dd>
                </>
              )}
              {result.effectiveDate && (
                <>
                  <dt>Effective date</dt>
                  <dd>{result.effectiveDate}</dd>
                </>
              )}
            </dl>
          </>
        )}
        {confirmed && result && (
          <div className="cancel-savings">
            <span>Projected annual savings</span>
            <strong>{money(result.projectedAnnualSavings)}</strong>
          </div>
        )}
        {!taskId && selected.status === "Active" && (
          <>
            {!error && <p>This sends a request for {name} to the demo provider API.</p>}
            <div className="cancel-savings">
              <span>Projected annual savings</span>
              <strong>{money(annualSavings(selected))}</strong>
            </div>
            <Button className="full-width" onClick={submitCancellation} loading={submitting}>
              <Sparkles size={16} /> Send demo cancellation request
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
