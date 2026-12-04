# Tally 🗡️

> **AI-assisted subscription tracking and cancellation demos**
>
> *Hackathon edition. See the [team guide](docs/hackathon-team-guide.md) for current assignments.*

[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688.svg?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Python](https://img.shields.io/badge/Python-3.12+-3776AB.svg?logo=python&logoColor=white)](https://www.python.org)
[![React](https://img.shields.io/badge/React-19.0-61DAFB.svg?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6.svg?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC.svg?logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF.svg?logo=vite&logoColor=white)](https://vitejs.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 📖 Table of Contents

- [Overview](#-overview)
- [The Problem & Value Proposition](#-the-problem--value-proposition)
- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [Repository Structure](#-repository-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup (FastAPI Gateway)](#backend-setup-fastapi-gateway)
  - [Frontend Setup (React 19 + Vite)](#frontend-setup-react-19--vite)
  - [Multi-Device Demo Configuration](#multi-device-demo-configuration)
- [API Reference](#-api-reference)
- [Testing & Quality Assurance](#-testing--quality-assurance)
- [License](#-license)

---

## ⚡ Overview

**Tally** tracks recurring subscriptions, surfaces renewal costs, and demonstrates cancellation through simulated provider accounts.

---

## 🩸 The Problem & Value Proposition

- **The Zombie Subscription Drain:** The average consumer loses over **$219/month** to forgotten subscriptions, sneaky renewal auto-bills, and unmonitored free trials.
- **Retention "Dark Patterns":** Streaming services and enterprise SaaS deliberately trap users in convoluted multi-step cancellation flows, hidden cancel buttons, guilt-trip modals, and aggressive discount bribes—violating the consumer-friendly spirit of the FTC's *Click-to-Cancel* mandate.
- **The Tally Defense:**
  1. **Autonomous Cancellation Agent:** Executes cancellations on the user's behalf with real-time SSE execution telemetry, navigating deceptive cancellation funnels to confirmed termination.
  2. **Vampire Risk Engine:** AI intelligence powered by Qwen analyzes subscription velocity, hidden price hikes, and cancellation friction.
  3. **Interactive Dark Pattern Sandbox:** A split-screen simulation demonstrating the agent tackling authentic replicas of real-world subscription cancellation mazes (Spotify & Adobe Creative Cloud).

---

## 🎯 Key Features

### 1. 🗡️ Autonomous Subscription Cancellation Agent
- Deploys an automated cancellation workflow targeting providers (Netflix, Spotify, Canva, Adobe).
- Streams real-time step-by-step execution telemetry via Server-Sent Events (`/api/agent/stream/{taskId}`).
- Automatically circumvents deceptive retention flows, confirms cancellation, and generates immutable audit receipts.
- Includes task state recovery (`/api/agent/tasks/{taskId}`) for reconnecting after network drops.

### 2. 🧠 "Analyze with AI" Vampire Risk Engine
- Powered by **Qwen 3.8 Flash** via OpenAI-compatible endpoints (`/api/ai/analyze`).
- Evaluates monthly and annual drain, usage frequency, and provider cancellation resistance.
- Explains subscription risk factors with clear natural-language justifications.

### 3. 🎮 Interactive Dark Pattern Sandbox
- High-fidelity, authentic interactive account portals for **Spotify** and **Adobe Creative Cloud** (`Figma Design/src/components/demo-sites/`).
- Split-screen view (`SandboxSplitView.tsx`) demonstrating the agent outmaneuvering multi-step discount bribes, guilt-trip surveys, and penalty fees.

### 4. 📑 Bank Statement CSV Ingestion
- Upload standard CSV bank statements (`Date, Merchant, Amount, Category`).
- Instantly detects recurring subscriptions, calculates projected annual drain, and scores cancellation urgency.

### 5. 🔐 Authentication & Modern SaaS Polish
- Seamless Google OAuth integration and email/password authentication.
- Real-time profile state, avatar badge rendering, and session management.
- Toast notifications for workspace and cancellation actions.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    User([User / Browser])

    subgraph Frontend ["Frontend (React 19 + Vite 8)"]
        UI[Dashboard & Landing Page]
        Term[Live Agent Terminal - SSE]
        Sandbox[Dark Pattern Sandbox - Spotify & Adobe]
    end

    subgraph Backend ["FastAPI Gateway (:8000)"]
        Router[API Gateway & Router]
        AuthSvc[Google OAuth & Sessions]
        StmtParser[CSV Statement Parser]
        AgentOrch[Cancellation Orchestrator]
        AIService[Qwen AI Risk Engine]
        DB[(Thread-Safe SQLite Store)]
    end

    subgraph DemoHub ["Demo Hub & Provider Mesh"]
        Hub[Demo Hub :8000/demo]
        P1[Netflix Provider Demo :8101]
        P2[Spotify Provider Demo :8102]
        P3[Canva Provider Demo :8103]
        P4[Adobe Provider Demo :8104]
    end

    subgraph External ["Optional AI Service"]
        QwenAPI[Qwen 3.8 Flash Endpoint]
    end

    User --> UI
    UI --> Router
    Term <-->|SSE Stream /api/agent/stream| AgentOrch
    Router --> AuthSvc
    Router --> StmtParser
    Router --> DB
    AgentOrch --> Hub
    Hub <--> P1 & P2 & P3 & P4
    AIService --> QwenAPI
```

---

## 📁 Repository Structure

```text
Tally/
├── Figma Design/               # Frontend Application (React 19 + Vite + Tailwind CSS v4)
│   ├── src/
│   │   ├── components/
│   │   │   ├── agent/         # Live Agent Terminal & cancellation progress modals
│   │   │   ├── auth/          # Google OAuth and email login modals
│   │   │   ├── dashboard/     # Subscriptions table, metrics & Vampire risk views
│   │   │   ├── demo-sites/    # Spotify & Adobe CC Dark Pattern Sandbox portals
│   │   │   ├── landing/       # High-converting landing page & interactive cards
│   │   │   └── ui/            # Reusable UI primitives, dialogs, and toast system
│   │   ├── services/          # Frontend API client and SSE stream hooks
│   │   └── types/             # TypeScript domain definitions
│   ├── package.json
│   └── vite.config.ts
├── backend/                    # Backend Gateway & Services (Python 3.12+ / FastAPI)
│   ├── app/
│   │   ├── api/routes/        # Endpoints: auth, subscriptions, agent, statement, demo
│   │   ├── domain/            # Pydantic schemas and domain models
│   │   ├── services/          # Orchestrator, statement parser, repository
│   │   ├── demo_hub.py        # Provider hub and AI analysis
│   │   ├── provider_server.py # Standalone provider simulator (Netflix, Spotify, Canva, Adobe)
│   │   └── main.py            # FastAPI entry point & CORS configuration
│   ├── tests/                 # Unit & integration test suite
│   ├── requirements.txt
│   └── .env.example
├── LICENSE                     # MIT License
└── README.md                   # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: v18.0.0 or higher (v20+ recommended)
- **Python**: v3.12 or higher
- **npm** or **pnpm**

---

### Backend Setup (FastAPI Gateway)

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Create and activate a virtual environment:**
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   *Edit `.env` with your settings:*
   ```env
   PORT=8000
   HOST=0.0.0.0
   CORS_ORIGINS=http://localhost:5173,http://localhost:8443
   PROVIDER_MODE=fixture          # Use 'fixture' for offline local mode, 'remote' for multi-device
   QWEN_API_KEY=YOUR_QWEN_KEY     # Optional: enables live Qwen AI risk analysis
   ```

5. **Start the API gateway:**
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```
   - API Gateway: `http://localhost:8000`
   - Interactive Swagger Docs: `http://localhost:8000/docs`
   - Health Check: `http://localhost:8000/health`

---

### Frontend Setup (React 19 + Vite)

1. **Navigate to the frontend directory:**
   ```bash
   cd "Figma Design"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create or verify `Figma Design/.env`:
   ```env
   VITE_API_URL=http://127.0.0.1:8000
   VITE_API_BASE_URL=http://localhost:8000
   ```

4. **Start the Vite development server:**
   ```bash
   npm run dev
   ```
   - Frontend UI: `http://localhost:8443` (or default Vite port `http://localhost:5173`)

---

### Multi-Device Demo Configuration

Tally supports running across independent devices to simulate real-world distributed provider services:

1. **Gateway Hub (Primary Machine):**
   - Run `uvicorn app.main:app --host 0.0.0.0 --port 8000` with `PROVIDER_MODE=remote`.
   - Point `*_API_URL` variables to the provider device IPs.

2. **Provider Devices (or Local Ports 8101–8104):**
   - Start 4 provider processes with their respective `PROVIDER_NAME`:
     ```bash
     # Terminal 1 - Netflix
     PROVIDER_NAME=netflix uvicorn app.provider_server:app --port 8101

     # Terminal 2 - Spotify
     PROVIDER_NAME=spotify uvicorn app.provider_server:app --port 8102

     # Terminal 3 - Canva
     PROVIDER_NAME=canva uvicorn app.provider_server:app --port 8103

     # Terminal 4 - Adobe
     PROVIDER_NAME=adobe uvicorn app.provider_server:app --port 8104
     ```

---

## 🔌 API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Service status |
| `POST` | `/api/auth/google` | Authenticate with Google OAuth token |
| `GET` | `/api/auth/me` | Fetch active session & user profile |
| `POST` | `/api/auth/logout` | Invalidate current session |
| `GET` | `/api/subscriptions` | List tracked subscriptions (`?refresh=true` reconciles live provider states) |
| `POST` | `/api/subscriptions` | Manually track a new subscription |
| `POST` | `/api/agent/cancel` | Dispatch autonomous cancellation task |
| `GET` | `/api/agent/stream/{taskId}` | Server-Sent Events (SSE) stream of agent execution steps |
| `GET` | `/api/agent/tasks/{taskId}` | Retrieve cancellation task history & recovery status |
| `POST` | `/api/ai/analyze` | Request Qwen AI Vampire Risk analysis for subscriptions |
| `POST` | `/api/statement/upload` | Ingest CSV bank statement for automated subscription detection |

Interactive documentation is available at `http://localhost:8000/docs`.

---

## 🧪 Testing & Quality Assurance

### Run Backend Unit & Integration Tests

From the repository root with virtual environment activated:
```bash
PROVIDER_MODE=fixture PYTHONPATH=backend python3 -m unittest discover -s backend/tests -v
```
*The test suite covers*
- Gateway health
- Subscriptions CRUD & idempotency
- Bank statement CSV parsing & Vampire Score computation
- End-to-end agent cancellation SSE streaming & task recovery
- Demo Hub distributed provider transactions

### Frontend Production Build

Validate TypeScript types and frontend build integrity:
```bash
cd "Figma Design"
npm run build
```

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

<p align="center">
  <b>Tally</b> • Review recurring charges and track cancellation outcomes.
</p>
