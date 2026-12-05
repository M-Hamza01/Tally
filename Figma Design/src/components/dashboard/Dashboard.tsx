import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from "react"
import { Plus } from "lucide-react"
import {
  analyzeSubscriptionApi,
  getSubscriptionsApi,
  type AiAnalysisResult,
} from "../../services/api"
import { seedSubscriptions } from "../../data/seedData"
import type { AgentCompletedEvent, DashboardSection, Page, Subscription } from "../../types"
import { annualSavings, monthly } from "../../utils/formatters"
import AgentExecutionModal from "../agent/AgentExecutionModal"
import { Toast } from "../common/Toast"
import { Button } from "../ui/Button"
import { toast } from "../ui"
import { AddEditSubscriptionDialog } from "./AddEditSubscriptionDialog"
import { ControlCard } from "./ControlCard"
import { DashboardHeader } from "./DashboardHeader"
import { InsightBanner } from "./InsightBanner"
import { RenewalsDialog } from "./RenewalsDialog"
import { Sidebar } from "./Sidebar"
import { StatGrid } from "./StatGrid"
import { SubscriptionsTable } from "./SubscriptionsTable"
import { UpcomingRenewalsCard } from "./UpcomingRenewalsCard"

export interface DashboardProps {
  name: string
  subscriptions: Subscription[]
  setSubscriptions: Dispatch<SetStateAction<Subscription[]>>
  logout: () => void
  onNavigate?: (p: Page) => void
}

export function Dashboard({
  name,
  subscriptions,
  setSubscriptions,
  logout,
  onNavigate,
}: DashboardProps) {
  const [section, setSection] = useState<DashboardSection>("Overview")
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("All categories")
  const [addOpen, setAddOpen] = useState(false)
  const [editing, setEditing] = useState<Subscription | null>(null)
  const [selectedForCancelId, setSelectedForCancelId] = useState<string | null>(null)
  const selectedForCancel = subscriptions.find((sub) => sub.id === selectedForCancelId)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notice, setNotice] = useState("")
  const [renewalsOpen, setRenewalsOpen] = useState(false)
  const [aiInsight, setAiInsight] = useState<AiAnalysisResult | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [analyzingSubId, setAnalyzingSubId] = useState<string | null>(null)

  // Sync with live FastAPI backend on initial mount
  useEffect(() => {
    let active = true
    async function syncBackendData() {
      try {
        const liveSubs = await getSubscriptionsApi()
        if (!active || liveSubs.length === 0) return
        setSubscriptions((current) => {
          const sampleIds = new Set(seedSubscriptions.map((sub) => sub.id))
          const liveIds = new Set(liveSubs.map((sub) => sub.id))
          const liveTones = new Set(liveSubs.map((sub) => sub.tone))
          const localRecords = new Map(current.map((sub) => [sub.id, sub]))
          const sampleOutcomes = new Map(current
            .filter((sub) => sampleIds.has(sub.id) && sub.demoCancellation)
            .map((sub) => [sub.tone, sub]))

          return [
            ...liveSubs.map((sub) => {
              const local = localRecords.get(sub.id) ?? sampleOutcomes.get(sub.tone)
              if (!local?.demoCancellation) return sub
              return {
                ...sub,
                status: local.status,
                demoCancellation: local.demoCancellation,
                latestCancellationTaskId: null,
                providerRequestId: null,
                cancellationEffectiveDate: local.cancellationEffectiveDate,
                projectedAnnualSavings: local.projectedAnnualSavings,
              }
            }),
            ...current.filter((sub) => !liveIds.has(sub.id) && (
              !sampleIds.has(sub.id) || (sub.demoCancellation && !liveTones.has(sub.tone))
            )),
          ]
        })
      } catch (e) {
        console.warn("Backend sync fallback to local store:", e)
      }
    }
    syncBackendData()
    return () => { active = false }
  }, [setSubscriptions])

  // Computed metrics
  const active = subscriptions.filter((s) => s.status === "Active")
  const cancelled = subscriptions.filter((s) => s.status === "Cancelled")
  const spend = subscriptions.filter((sub) => sub.status !== "Cancelled")
    .reduce((sum, s) => sum + monthly(s), 0)
  const savings = cancelled.reduce((sum, s) => sum + monthly(s), 0)
  const sortedRenewals = [...active].sort((a, b) =>
    a.renewal.localeCompare(b.renewal),
  )

  const visible = subscriptions.filter(
    (s) =>
      (section === "Cancellation history"
        ? s.status === "Cancelled"
        : s.status !== "Cancelled") &&
      s.name.toLowerCase().includes(search.toLowerCase()) &&
      (category === "All categories" || s.category === category),
  )

  function handleSaveSubscription(sub: Subscription) {
    setSubscriptions(
      editing
        ? subscriptions.map((s) => (s.id === editing.id ? sub : s))
        : [...subscriptions, sub],
    )
    setAddOpen(false)
    setEditing(null)
    setNotice(
      editing
        ? `Updated ${sub.name}.`
        : `Added ${sub.name} to Tally active tracking.`,
    )
  }

  function handleDemoCancellation(id: string) {
    const today = new Date().toISOString().slice(0, 10)
    setSubscriptions((current) => current.map((sub) => {
      if (sub.id !== id || sub.status !== "Active") return sub
      const provider = sub.provider ?? sub.tone
      const demoCancellation = provider === "adobe" ? "pending"
        : provider === "spotify" || provider === "netflix" ? "scheduled" : "confirmed"
      return {
        ...sub,
        demoCancellation,
        status: demoCancellation === "confirmed" ? "Cancelled" : "Pending Cancellation",
        latestCancellationTaskId: null,
        providerRequestId: null,
        cancellationEffectiveDate: demoCancellation === "confirmed" ? today
          : demoCancellation === "scheduled" ? (sub.renewal > today ? sub.renewal : today) : null,
        projectedAnnualSavings: demoCancellation === "confirmed" ? annualSavings(sub) : null,
      }
    }))
  }

  const handleCancellationOutcome = useCallback((
    id: string,
    taskId: string,
    result: AgentCompletedEvent | null,
  ) => {
    setSubscriptions((current) => current.map((sub) => {
      if (sub.id !== id || sub.latestCancellationTaskId !== taskId) return sub
      if (sub.status === "Cancelled" && result?.providerStatus !== "cancelled") return sub
      const status = !result ? "Active" : result.providerStatus === "cancelled"
        ? "Cancelled" : "Pending Cancellation"
      return {
        ...sub,
        status,
        providerRequestId: result?.providerRequestId,
        cancellationEffectiveDate: result?.effectiveDate,
        projectedAnnualSavings: status === "Cancelled" ? result?.projectedAnnualSavings : null,
      }
    }))
  }, [setSubscriptions])

  function handleRestoreSubscription(sub: Subscription) {
    setSubscriptions(
      subscriptions.map((item) =>
        item.id === sub.id ? {
          ...item,
          status: "Active",
          demoCancellation: "restored",
          latestCancellationTaskId: null,
          providerRequestId: null,
          cancellationEffectiveDate: null,
          projectedAnnualSavings: null,
        } : item,
      ),
    )
    setNotice(`Restored ${sub.name} to active monitoring.`)
  }

  async function handleAnalyze(sub: Subscription) {
    setAnalyzing(true)
    setAnalyzingSubId(sub.id)
    const toastId = toast.loading("Analyzing with AI...", {
      description: `Evaluating ${sub.name} (${sub.category}) for recurring cost...`,
    })

    try {
      const result = await analyzeSubscriptionApi(sub)
      setAiInsight(result)
      setSubscriptions(
        subscriptions.map((s) => (s.id === sub.id ? { ...s, vampireScore: result.riskScore } : s)),
      )
      toast.success("AI Analysis Complete", {
        id: toastId,
        description: result.formattedSummary,
      })
    } catch (err: any) {
      toast.error("Analysis unavailable", {
        id: toastId,
        description: err?.message || "AI analysis unavailable",
      })
    } finally {
      setAnalyzing(false)
      setAnalyzingSubId(null)
    }
  }

  return (
    <div className="dashboard">
      <Sidebar
        section={section}
        setSection={setSection}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeCount={active.length}
        onNavigate={onNavigate}
      />

      <div className="dashboard-main">
        <DashboardHeader
          section={section}
          onToggleSidebar={() => setSidebarOpen(true)}
          onOpenRenewals={() => setRenewalsOpen(true)}
          onLogout={logout}
          onNavigate={onNavigate}
        />


        <main className="dashboard-content">
          <div className="dashboard-title">
            <div>
              <span className="eyebrow">DEMO WORKSPACE</span>
              <h1>
                {section === "Overview"
                  ? `Welcome back, ${name.split(" ")[0]}.`
                  : section === "Subscriptions"
                    ? "Tracked subscriptions"
                    : "Cancellation history"}
              </h1>
              <p>
                {section === "Overview"
                  ? "Review recurring spend and upcoming renewals."
                  : section === "Subscriptions"
                    ? "Manage your subscriptions and view cancellation status."
                    : "Review completed cancellations and their source."}
              </p>
            </div>
            <Button
              onClick={() => {
                setEditing(null)
                setAddOpen(true)
              }}
            >
              <Plus size={17} />
              Add subscription
            </Button>
          </div>

          {/* Section: Overview */}
          {section === "Overview" && (
            <>
              <StatGrid
                spend={spend}
                savings={savings}
                active={active}
                cancelled={cancelled}
              />
              <InsightBanner
                active={active}
                onOpenCancel={(sub) => setSelectedForCancelId(sub.id)}
                onAnalyze={handleAnalyze}
                analyzing={analyzing}
                insight={aiInsight}
              />
              <SubscriptionsTable
                section={section}
                visible={visible}
                allCount={subscriptions.length}
                search={search}
                setSearch={setSearch}
                category={category}
                setCategory={setCategory}
                onEdit={(sub) => {
                  setEditing(sub)
                  setAddOpen(true)
                }}
                onOpenCancel={(sub) => setSelectedForCancelId(sub.id)}
                onRestore={handleRestoreSubscription}
                onAnalyze={handleAnalyze}
                analyzingSubId={analyzingSubId}
                onNavigate={onNavigate}
              />
              <div className="dashboard-lower">
                <UpcomingRenewalsCard renewals={sortedRenewals} />
                <ControlCard />
              </div>
            </>
          )}

          {/* Section: Subscriptions or Cancellation History */}
          {(section === "Subscriptions" || section === "Cancellation history") && (
            <SubscriptionsTable
              section={section}
              visible={visible}
              allCount={subscriptions.length}
              search={search}
              setSearch={setSearch}
              category={category}
              setCategory={setCategory}
              onEdit={(sub) => {
                setEditing(sub)
                setAddOpen(true)
              }}
              onOpenCancel={(sub) => setSelectedForCancelId(sub.id)}
              onRestore={handleRestoreSubscription}
              onAnalyze={handleAnalyze}
              analyzingSubId={analyzingSubId}
              onNavigate={onNavigate}
            />
          )}

          <footer className="dashboard-footer">
            <span>Tally · Subscription Management</span>
            <span>Hackathon Live Preview</span>
          </footer>
        </main>
      </div>

      {/* Add / Edit Subscription Dialog */}
      <AddEditSubscriptionDialog
        open={addOpen}
        onOpenChange={(open) => {
          setAddOpen(open)
          if (!open) setEditing(null)
        }}
        editing={editing}
        onSave={handleSaveSubscription}
      />

      {/* Demo cancellation dialog */}
      {selectedForCancel && <AgentExecutionModal
        key={selectedForCancel.id}
        selected={selectedForCancel}
        onClose={() => setSelectedForCancelId(null)}
        onSimulate={handleDemoCancellation}
        onOutcome={handleCancellationOutcome}
        onGoToHistory={() => {
          setSelectedForCancelId(null)
          setSection("Cancellation history")
        }}
      />}

      {/* Renewals Timeline Dialog */}
      <RenewalsDialog
        open={renewalsOpen}
        onOpenChange={setRenewalsOpen}
        renewals={sortedRenewals}
      />

      {/* Notification Toast */}
      <Toast message={notice} onClose={() => setNotice("")} />
    </div>
  )
}
