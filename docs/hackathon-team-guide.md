# Tally Temporary Hackathon Team Guide

**For Hamza, Sarim, and Ali Hassan.** Start from the card-free baseline and use the [PRD](PRD.md) as the acceptance checklist. The filenames and branches below are proposed so everyone can begin from the same boundaries. Replace this guide with GitHub issues or archive it after the hackathon.

## Roles and file ownership

| Teammate | Owns | Files to work in | First reviewable PR |
| --- | --- | --- | --- |
| **Hamza** | Product decisions, frontend and backend integration, API contracts, cancellation status, and final release | `backend/app/` and shared frontend files under `Figma Design/src/`, including `services/api.ts`, `types/index.ts`, `components/agent/AgentExecutionModal.tsx`, `App.tsx`, and `components/dashboard/Dashboard.tsx` | Fix cancellation outcome and recovery. Publish the agreed data contract before wiring the new workflow into shared files. |
| **Sarim** | Frontend for statement preview and follow-up results | New files under `Figma Design/src/components/statement-review/`, initially `StatementReview.tsx` and `FollowUpResult.tsx`. Keep any component-specific styles in that folder. | Build the two components with typed props and sample data. Show an empty preview, a validation error, a recurring candidate, a possible later charge, a clean check, and a pending check. Hamza connects them to the dashboard. |
| **Ali Hassan** | Synthetic statement data and regression checks for the demo | New CSV files under `backend/tests/fixtures/statements/` and `backend/tests/test_statement_follow_up.py`. Own the rehearsal checklist in the PR description. | Add labeled fixture files with expected outcomes in the PR description. Add focused backend tests once Hamza publishes the contract. Run the demo and file reproducible issues for anything that breaks. |

Each person commits and pushes their own work using their own GitHub account. Every PR should solve a reviewable task. If an assignment needs a shared file, add the path and needed change to the PR description or issue so Hamza can make the integration edit.

## What to agree on before integration

- **Use the PRD CSV columns.** Ali Hassan can start the samples immediately. Suggested files are `before.csv`, `after-charge.csv`, `after-clean.csv`, `after-incomplete.csv`, and `invalid.csv`. Use fictitious merchants and no account identifiers. The before sample should have three monthly debits for one merchant and an unrelated purchase. Use a fixed cancellation effective date for the examples. Keep statement coverage dates and expected outcomes in the tests or PR description, since coverage can extend past the last transaction.
- **Use a small frontend contract.** Hamza publishes sample request and response payloads in the integration PR or linked issue. Include source dates and amounts, the candidate's estimated renewal, row errors, the cancellation outcome and effective date, and the follow-up status with its checked-through date or matched debit. Sarim can start on rendered states with sample props while the backend is being wired.
- **Use one path for the stage demo.** Ali rehearses the fixtures against the integrated branch. Sarim checks the UI for the same cases. Hamza resolves disagreements between the on-screen result and the expected backend outcome.

### Preview and follow-up contract

Use these proposed component props and test expectations for the first implementation. Hamza owns the service and endpoint wiring. The fixture and UI branches can start from these shapes.

```ts
type ChargeEvidence = {
  date: string
  merchant: string
  amountMinor: number
  currency: string
}

type StatementPreview = {
  errors: { row: number; message: string }[]
  candidates: {
    id: string
    merchant: string
    charges: ChargeEvidence[]
    estimatedRenewal: string
    needsReview: boolean
  }[]
}

type FollowUpResult = {
  status: "possible_charge" | "no_match" | "pending"
  effectiveDate: string | null
  checkedThrough: string | null
  matchingCharges: ChargeEvidence[]
  summary: string
}
```

Dates are ISO calendar dates (`YYYY-MM-DD`). Amounts use integer minor units, so `1299` with `USD` displays as `$12.99`. CSV row numbers include the header as row 1. An empty `candidates` list is valid. Preview has no write side effects, and the user confirms any import or candidate corrections in a separate action.

For a sample expected renewal of December 10 with a five-day tolerance, use December 5–15 as the complete comparison window. With a November 30 cancellation effective date, a matching debit on December 10 yields `possible_charge`. Coverage from December 1–20 with no match yields `no_match` and a checked-through date of December 20. Coverage that ends December 12 with no match yields `pending`. A matching debit found after the effective date can be shown even if the statement ends before the window closes.

## GitHub and commits

1. The repository is [M-Hamza01/Tally](https://github.com/M-Hamza01/Tally). Hamza manages access for Sarim and Ali Hassan. Everyone should make a fresh clone of Tally before starting their branch. Anyone with unpushed edits from an older clone can copy their changed files into a fresh branch and commit them there.

2. Sarim and Ali clone the new repo. In a fresh clone, the remote is called `origin`. Start a new branch from an updated `main`. Use `feature/statement-review-ui` for Sarim, `test/statement-fixtures` for Ali, and `fix/cancellation-outcomes` for Hamza's first PR.

   ```powershell
   git switch main
   git pull --ff-only origin main
   git switch -c feature/statement-review-ui
   ```

3. Check the diff and stage only assigned files. Push after the first working slice and again when review feedback is addressed. These commands show Sarim's first commit as an example.

   ```powershell
   git status --short
   git diff
   git add -- "Figma Design/src/components/statement-review/StatementReview.tsx"
   git diff --cached
   git commit -m "Add statement review preview component"
   git push -u origin feature/statement-review-ui
   ```

   Other meaningful commits could be `Add synthetic statement fixtures for renewal checks`, `Cover incomplete statement coverage in follow-up tests`, or `Recover cancellation status after stream disconnect`. Keep real statements, local databases, generated builds, dependencies, and environment keys out of commits.

4. Open a draft PR early. In the body, include the issue or PRD requirement, exact files changed, how to verify it, and any dependency on another PR. Add a screenshot for UI changes or an expected-versus-actual example for test changes. Hamza reviews Sarim's and Ali's code. Sarim checks Hamza's UI behavior and Ali checks his demo outcomes. Use merge commits where available to preserve each person's commits on `main`.

5. Merge the standalone fixture data and UI work as soon as each is reviewable. Merge tests that depend on a new API or service contract after the contract lands. Hamza wires the components and runs the full walkthrough on `main` before rehearsal.

## Local setup and checks

Use two PowerShell terminals from the repository root. For the first backend setup, install the requirements with `python -m pip install -r backend/requirements.txt` using Python 3.12 or newer. Run the backend with fixture data:

```powershell
cd backend
$env:PROVIDER_MODE = 'fixture'
$env:SUBSLAYER_DB_PATH = ':memory:'
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Run the frontend in the other terminal, starting from the root:

```powershell
cd "Figma Design"
npm ci
npm run dev
```

Open [Tally locally](http://127.0.0.1:8443/). Select **Log in → Explore with sample data** for the dashboard or **Live Sandboxes** for the provider demos. If you copied `backend/.env.example` to `backend/.env`, set its `PROVIDER_MODE` to `fixture` as well because the gateway loads the file with overrides.

Before review, run the checks that fit your assignment. From `Figma Design/`, run `npm run build` and `npx tsc --noEmit`. From the root, run the backend suite with isolated state:

```powershell
$env:PYTHONPATH = (Resolve-Path backend).Path
$env:PROVIDER_MODE = 'fixture'
$env:SUBSLAYER_DB_PATH = ':memory:'
python -m unittest discover -s backend/tests -v
```

## Prompts to give your AI assistant

### Hamza

> Read `docs/PRD.md` and `docs/hackathon-team-guide.md`. On `fix/cancellation-outcomes`, trace the cancellation request, SSE stream, task endpoint, and dashboard updates. Map backend status and evidence correctly, recover from a dropped stream, and remove fabricated proof or success from the dashboard path. Check pending, scheduled, failed, and confirmed outcomes. Then draft the preview and follow-up data contract so Sarim and Ali can work from the same sample payloads. Leave their assigned component and fixture files for their PRs. Show me the diff and checks before any commit or push.

### Sarim

> Read `docs/PRD.md` and `docs/hackathon-team-guide.md`. On `feature/statement-review-ui`, build `StatementReview.tsx` and `FollowUpResult.tsx` under `Figma Design/src/components/statement-review/`. Follow the existing dashboard styling and use typed props with sample values. Render the empty and error states, charge evidence, possible charge after cancellation, clean statement, and pending coverage. Keep API calls and dashboard wiring in Hamza's scope. Run the frontend build and TypeScript check, and show me the exact files and verification steps for my PR.

### Ali Hassan

> Read `docs/PRD.md` and `docs/hackathon-team-guide.md`. On `test/statement-fixtures`, add synthetic CSVs under `backend/tests/fixtures/statements/` for the before statement, a later matching charge, a clean renewal window, incomplete coverage, and malformed input. Write the expected outcome for each in my PR description. Once Hamza shares the contract, add focused unittest cases in `backend/tests/test_statement_follow_up.py` for those scenarios and repeat imports. Keep production changes in Hamza's scope. Show me the test command, results, and a short manual checklist I can run during rehearsal.
