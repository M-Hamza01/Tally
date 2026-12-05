import type { Subscription } from "../types"

function renewalIn(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export const seedSubscriptions: Subscription[] = [
  {
    id: "1",
    name: "Netflix",
    category: "Entertainment",
    price: 15.49,
    cycle: "Monthly",
    renewal: renewalIn(3),
    status: "Active",
    mark: "N",
    tone: "netflix",
    vampireScore: 65,
  },
  {
    id: "2",
    name: "Spotify",
    category: "Entertainment",
    price: 10.99,
    cycle: "Monthly",
    renewal: renewalIn(5),
    status: "Active",
    mark: "S",
    tone: "spotify",
    vampireScore: 42,
  },
  {
    id: "3",
    name: "Adobe Creative Cloud",
    category: "Productivity",
    price: 59.99,
    cycle: "Monthly",
    renewal: renewalIn(7),
    status: "Active",
    mark: "A",
    tone: "adobe",
    vampireScore: 89,
  },
  {
    id: "4",
    name: "Notion Plus",
    category: "Productivity",
    price: 10.0,
    cycle: "Monthly",
    renewal: renewalIn(11),
    status: "Active",
    mark: "N",
    tone: "notion",
    vampireScore: 35,
  },
  {
    id: "5",
    name: "iCloud+ 2TB",
    category: "Storage",
    price: 9.99,
    cycle: "Monthly",
    renewal: renewalIn(14),
    status: "Active",
    mark: "☁",
    tone: "icloud",
    vampireScore: 20,
  },
  {
    id: "6",
    name: "Figma Professional",
    category: "Productivity",
    price: 144.0,
    cycle: "Yearly",
    renewal: renewalIn(21),
    status: "Active",
    mark: "F",
    tone: "figma",
    vampireScore: 50,
  },
  {
    id: "7",
    name: "ChatGPT Plus",
    category: "Productivity",
    price: 20.0,
    cycle: "Monthly",
    renewal: renewalIn(24),
    status: "Active",
    mark: "C",
    tone: "chatgpt",
    vampireScore: 55,
  },
  {
    id: "8",
    name: "YouTube Premium",
    category: "Entertainment",
    price: 13.99,
    cycle: "Monthly",
    renewal: renewalIn(28),
    status: "Active",
    mark: "Y",
    tone: "youtube",
    vampireScore: 60,
  },
]

export const landingFaqs: [string, string][] = [
  [
    "How does the cancellation demo work?",
    "Choose a demo subscription to simulate a cancellation and see its status. The outcome is saved in this browser.",
  ],
  [
    "Do I need to connect a bank account?",
    "You can use the workspace and sandbox with sample data.",
  ],
  [
    "How do I open the sample workspace?",
    "Choose Log in, then Explore with sample data to try editing subscriptions and reviewing renewals.",
  ],
]
