export type Subscription = {
  id: string
  name: string
  category: "Entertainment" | "Productivity" | "Storage" | "Other" | string
  price: number
  cycle: "Monthly" | "Yearly"
  renewal: string
  status: "Active" | "Cancelled" | "Pending Cancellation"
  mark?: string
  tone?: "netflix" | "spotify" | "adobe" | "notion" | "icloud" | "figma" | "custom" | string
  vampireScore?: number
  provider?: string
  providerSubscriptionId?: string | null
  latestCancellationTaskId?: string | null
  providerRequestId?: string | null
  cancellationEffectiveDate?: string | null
  projectedAnnualSavings?: number | null
}

export type AgentStepEvent = {
  step: number
  total: number
  message: string
  timestamp: string
}

export type AgentCompletedEvent = {
  status: string
  subscriptionId: string
  provider: string
  providerRequestId: string | null
  providerStatus: string
  effectiveDate?: string | null
  message: string
  projectedAnnualSavings: number
  evidenceType?: string
}

export type CancellationTask = {
  taskId: string
  status: string
  steps: AgentStepEvent[]
  result: AgentCompletedEvent | null
  errorMessage: string | null
}

export type CancelAgentResponse = {
  taskId: string
  status: string
  streamUrl: string
}

export type Page =
  | "landing"
  | "login"
  | "signup"
  | "app"
  | "demo-spotify"
  | "demo-adobe"
  | "sandbox"

export type User = {
  id: string
  email: string
  name: string
  createdAt?: string
  provider?: "password" | "google" | string
  avatar?: string | null
}

export type DashboardSection =
  | "Overview"
  | "Subscriptions"
  | "Cancellation history"
