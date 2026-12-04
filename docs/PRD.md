# Tally Hackathon Product Requirements

**Draft for team review**

Hamza is the product lead.

## Product goal

Tally helps people find recurring charges, work out who bills them, and check whether they were charged again after cancelling. The core user is someone who manages several subscriptions and has a CSV export of their transactions. The hackathon demo should answer the user's question with evidence on screen. *I cancelled this. Did it bill me again?*

The current app already has a subscription dashboard, a statement upload API, and Spotify and Adobe cancellation sandboxes. This release connects statement evidence to a cancellation record and a follow-up check. The stage demo uses synthetic data and runs in fixture mode on one machine.

## Must-have requirements

| Requirement | Expected behavior |
| --- | --- |
| Statement preview | Support one CSV format with `Date,Merchant,Amount,Category`. Use ISO dates and positive decimal amounts for debits. Ask the user to select one currency per import. Show row numbers and reasons for invalid rows. Previewing a file leaves the subscription list untouched. |
| Recurring charge review | Suggest a monthly subscription when at least three debits for the same normalized merchant and currency follow a plausible calendar-month cadence. Show the source dates and amounts, and label the next date as an estimate. Let the user confirm, correct, or dismiss the candidate. Surface ambiguous matches for review. Reimporting the same transactions leaves the totals and tracked subscriptions unchanged. |
| Billing route | Offer reviewed instructions for the providers in the demo, with direct, app-store, and partner billing where applicable. Ask the user who bills them when the statement is ambiguous. Show relevant contract terms before the user proceeds. In personal mode, the user completes cancellation with the biller and records the result. |
| Cancellation record | Store the subscription, status, source of evidence, and effective date when known. User-recorded confirmations and demo provider results show their source. Map pending, scheduled, confirmed, and failed outcomes from the backend accurately. Recover a disconnected stream using the task-status API. A queued request, a dropped connection, or a failed request cannot advance the record to confirmed. |
| Follow-up statement | Ask for the statement start and end dates. For a confirmed cancellation, flag a plausible matching debit posted after the effective date as **Possible charge after cancellation**, with the matching evidence and a prompt to review it. If the entire expected renewal window is covered and there is no match, show **No matching charge found through [date]**. If coverage or the effective date is missing, show **Check pending** and explain what is needed. |
| Dashboard and demo | Keep the existing tracking and renewal views. Show pending and confirmed cancellation states distinctly. Compute any savings shown from confirmed plan amounts and label them **projected**. Synthetic activity and provider responses carry a visible demo label. The shared demo uses bundled samples. Personal CSVs stay on the user's machine until account-level isolation is ready. |

## Release scope

The hackathon scope excludes virtual cards, payment blocking, bank linking, background notifications, and automation against real merchant accounts. The core flow uses deterministic rules. Existing AI explanations can remain optional if they leave amounts and cancellation states up to the application and work independently of the core flow.

For the first release, qualify renewal estimates using calendar months and start with a five-day tolerance around the expected day, including month-end dates. Use positive debits from the supported format. Defer annual and weekly inference, currency conversion, and automatic parsing of arbitrary bank exports. Offer manual review when the same descriptor could refer to multiple plans or an amount could be a fee rather than a renewal.

## Demo and acceptance criteria

1. Load the bundled sample with three monthly debits and one unrelated purchase. The preview suggests one subscription, shows its evidence, and creates one tracked item only after confirmation.
2. In the dashboard, show how a demo provider reports a scheduled, pending, failed, or confirmed result. A confirmed result shows the source and effective date. Dropping the stream does not display a success state.
3. For the end-to-end statement walkthrough, record a synthetic confirmation with a fixed effective date for the imported sample. Load a follow-up statement that includes a matching post-cancellation debit. The candidate charge, effective date, and cancellation source appear together. This keeps the fixture dates independent of the rehearsal date.
4. Repeat with a complete clean statement and then with a statement that ends before the renewal window closes. The first shows the checked-through date, and the second remains pending.
5. Reimport the first statement and try a malformed one. The reimport keeps the same totals. Invalid amounts are reported and never replaced with fabricated values.

For rehearsal, aim for a two-minute end-to-end walkthrough with fixture mode and no external keys. The release gate is a passing frontend build and type check, backend tests for the scenarios above, and a manual walkthrough showing zero failures or pending outcomes displayed as confirmed cancellations.

## Build sequence

1. Make cancellation status and evidence reliable. Agree on the CSV fixture format and the data the new UI will display.
2. Build and connect the statement preview, candidate confirmation, and cancellation record.
3. Add the follow-up check, rehearse the stage flow, and fix issues that block or misstate its outcome.

The team assignments and GitHub workflow are in the [temporary hackathon team guide](hackathon-team-guide.md).
