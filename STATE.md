# Ivylevel OS — Longitudinal State Ledger (`STATE.md`)

> **Rule:** Strictly capped at `<100 lines`. Updated on every completed step/PR. New chats read `AGENTS.md`, this ledger, and the active OpenSpec change.

- **Last Updated:** 2026-12-14 (roles only; see DEC-014)
- **Current Phase:** MVP Build
- **Active Milestone:** `v0.1.0` — Clean-Slate `sirajnazir/ivylevel-os` MVP (4-Workspace UI + Spec-Driven CI Gate)
- **Active Linear Issue:** `IVY-5` — "Plane 1 4-Workspace Executive UI & Eval Gate" (live issue per founder ruling Dec 2, 2026; Linear's seeded `IVY-1`..`IVY-4` onboarding issues deleted)
- **Active Branch / PR:** `feat/ivy-5-os-mvp` → [Build PR #2](https://github.com/sirajnazir/ivylevel-os/pull/2) — **Step 4: Build PR #2 Open**
- **Builder of Record:** Astra (engineering lead, DEC-014)
- **Canonical Spec:** `sirajnazir/startup-os` `canon/` (Startup OS generic core; Ivylevel specs preserved in `canon/lineage/ivylevel/`)
- **Approved Build Baseline:** `main` at `85b864cd` (Spec PR #1 merged)
- **Active Spec:** `openspec/changes/ivy-1-os-mvp/` (IVY-5)

## Locked Decisions (Do Not Re-Litigate Without Siraj)
- **DEC-001 (Dec 2, 2026):** Decouple Plane 1 into clean-slate public showcase repo `sirajnazir/ivylevel-os` (zero PII, zero coaching IP); keep Plane 2 live ops in private `ivylevel-agentic-automation-v1.0`; keep Plane 3 (AI coaching) HELD.
- **DEC-002 (Dec 2, 2026):** Bootstrap Plane 1 on **Linear Free ($0)** + **GitHub (`OpenSpec` + Actions)** + **Railway**; upgrade to PostHog/Promptfoo/Langfuse/Paperclip only when Strangler-Fig pain triggers hit.
- **DEC-003 (Dec 2, 2026):** Enforce Design-First (`P1-02` VP/CPO/CTO 60-Second Intuition Rule: Level-1 visual simplicity at `1280×800` ~640px; operational rigor at Level 2–3).
- **DEC-004 (Dec 2, 2026):** Strict RACI (`P1-03 v1.1`): Siraj = sole `A`; Gemini = Plane 1 Master Spec Lead; Muse/Bidu = Browser/Admin Ops & Independent Verifier; Astra = CI/Backend Integrator; Claude = Design + Code Builder; Grok = Scout. **SUPERSEDED on Dec 14, 2026 by DEC-014.**
- **DEC-014 (Dec 14, 2026):** Roles: Siraj = sole `A` (specs, vendors, money, releases); Grok Bot = product owner and spec lead; Astra = engineering lead; Spec Keeper = canonical spec keeper; Verifier = independent verification. Full RACI in `sirajnazir/startup-os` `canon/ROLES.md`. (Decision numbering continues in `canon/DECISIONS.md`.)

## Current Handoff Queue (Exact Sequence)
1. **[DONE — Dec 2, 2026]** Execute Hour-0 Bootstrap (`MUSE-HOUR-0-BOOTSTRAP-RUNBOOK.md`): create public `sirajnazir/ivylevel-os`, enable `main` branch protection, create Linear Free workspace (`Ivylevel OS`) with 10 workflow states + `IVY-1`, connect Linear ↔ GitHub (PR merge → `Verify / Eval Gate`).
2. **[DONE — Gemini (`R`), Siraj (`A`)]** Spec PR #1 merged with `openspec/changes/ivy-1-os-mvp/`.
3. **[DESIGN — Siraj (`A`)]** The Build PR implements the approved responsive spec. Visual approval belongs to Siraj.
4. **[NOW — Step 4: Build PR #2 Open — OpenAI Codex (`R`)]** Next.js and Tailwind executive UI, isolated fixtures, and six Playwright checks in `eval-gate.yml`. Siraj reviews and owns the merge decision.
5. **[AFTER MERGE — Verifier (`R`), Siraj (`A`); reassigned from Muse/Bidu by DEC-014]** Independently verify at `Verify / Eval Gate`. Siraj owns `Release Review` and the `v0.1.0` tag.

## Active Holds & Guardrails
- Zero PII in Git, Linear, or prompts (`STU-*` / `COA-*` only).
- Do not touch private `ivylevel-agentic-automation-v1.0` or live Railway coaching volumes from this repo.
- Plane 3 (AI coaching / `GP-ENGINE-001`) remains HELD.
