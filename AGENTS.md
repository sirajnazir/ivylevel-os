# Ivylevel OS — Universal Agent Entry Point (`AGENTS.md`)

Every AI agent (**Grok Bot**, **Astra**, **Spec Keeper**, **Verifier**, and any agent working for them) MUST read this file and `STATE.md` first before proposing, editing, or executing any work.

## 0. Roles (DEC-014, Dec 14, 2026; supersedes DEC-004)
- **Siraj (Founder):** sole approver (`A`) of specs, vendors, money and releases.
- **Grok Bot:** product owner and spec lead. Owns purpose, priorities, requirements and handoffs.
- **Astra:** engineering lead. Turns handoffs into engineering plans, tasks, code and PRs.
- **Spec Keeper:** keeps the canonical spec, versions, decisions and changelog.
- **Verifier:** independently verifies builds live before release. Never writes product code.
- **Canonical spec:** [`sirajnazir/startup-os` `canon/`](https://github.com/sirajnazir/startup-os/tree/canon/v1.0.0/canon) (roles, loop and definition of done in `canon/ROLES.md`). The Ivylevel specs in this repo are preserved and also copied whole to `canon/lineage/ivylevel/` for a later Ivylevel variant.

## 1. Strategic Architecture (3 Planes)
- **Plane 1 — Company Strategy & Delivery OS (`sirajnazir/ivylevel-os`):** **P0 — Active Clean-Slate Build & Flagship Portfolio.**
- **Plane 2 — Service Operations Automation (`sirajnazir/ivylevel-agentic-automation-v1.0`):** **P1 — Close `.10` signing acceptance & `IVY-BL-0001` backups (separate private repo; do not touch from here).**
- **Plane 3 — AI Inside Coaching (`GP-ENGINE-001`):** **P2 — HELD / DEPRIORITIZED.**

## 2. Authoritative Homes (Single Source of Truth)
- **Live Queue & Workflow State:** Linear (`Ivylevel OS` workspace)
- **Current Longitudinal State (<100 lines):** `STATE.md` (updated on every completed PR)
- **Specs, Eval Contracts, Decisions & Receipts:** GitHub (`openspec/`, `decisions/`, `receipts/`)
- **Live Deployed Runtime:** Railway.app
- **Canonical Startup OS spec (generic core):** `sirajnazir/startup-os` `canon/`

## 3. Six Non-Negotiable Laws
1. **No Self-Verification:** Builders (`Astra` and its engineering agents) never mark work `Verified`; the `Verifier` agent + CI own `Verify / Eval Gate`.
2. **PR Merge ≠ Done:** Merging a PR moves Linear to `Verify / Eval Gate`, never `Released`.
3. **No Direct Pushes to `main`:** All changes flow through Spec PR (`spec/*`) → Implementation PR (`feat/*`) with CI green.
4. **No Stacked Amendments:** Edit specs cleanly in place with semantic versions (`vMAJOR.MINOR`) and archive completed `openspec/changes/`.
5. **Zero PII:** Synthetic IDs (`STU-*`, `COA-*`) only across Git, Linear, and prompts.
6. **Update `STATE.md` on Exit:** Every completed PR updates `STATE.md` (<100 lines) so any new chat resumes cold in 10 seconds.

## 4. Standard 10-Line Handoff Header
```text
PACKET ID:        [e.g., P1-IVY-1]
PLANE & PRIORITY: [Plane 1 P0]
LINEAR ISSUE:     [IVY-1 + current state]
REPO & BASELINE:  [sirajnazir/ivylevel-os @ branch/SHA]
FROM → TO:        [Sending Actor → Receiving Actor]
JOB TO DO:        [1-sentence concrete deliverable]
INPUT LINKS:      [Exact openspec/PR/doc paths]
EXIT GATE:        [Exact PASS/HOLD/BLOCK verification criteria]
HARD HOLDS:       [Zero PII · No direct push to main · No unapproved deploy]
DECIDER ON BLOCK: [Siraj (Founder)]
```
