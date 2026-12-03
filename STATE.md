# Ivylevel OS — Longitudinal State Ledger (`STATE.md`)

> **Rule:** Strictly capped at `<100 lines`. Updated on every completed step/PR. Any new LLM chat (Gemini, Astra, Claude, Muse, Grok) reads `AGENTS.md` + this file to resume with 100% continuity in 10 seconds.

- **Last Updated:** 2026-12-02T18:38:00-08:00
- **Current Phase:** Hour-0 Bootstrap (Dogfooding Plane 1 to Build Plane 1)
- **Active Milestone:** `v0.1.0` — Clean-Slate `sirajnazir/ivylevel-os` MVP (4-Workspace UI + Spec-Driven CI Gate)
- **Active Linear Issue:** `IVY-5` — "Plane 1 4-Workspace Executive UI & Eval Gate" (live issue per founder ruling Dec 2, 2026; Linear's seeded `IVY-1`..`IVY-4` onboarding issues deleted)
- **Active Branch / PR:** `spec/ivy-5-os-mvp` → Spec PR #1 — **Step 2: Spec PR #1 Open**

## Locked Decisions (Do Not Re-Litigate Without Siraj)
- **DEC-001 (Dec 2, 2026):** Decouple Plane 1 into clean-slate public showcase repo `sirajnazir/ivylevel-os` (zero PII, zero coaching IP); keep Plane 2 live ops in private `ivylevel-agentic-automation-v1.0`; keep Plane 3 (AI coaching) HELD.
- **DEC-002 (Dec 2, 2026):** Bootstrap Plane 1 on **Linear Free ($0)** + **GitHub (`OpenSpec` + Actions)** + **Railway**; upgrade to PostHog/Promptfoo/Langfuse/Paperclip only when Strangler-Fig pain triggers hit.
- **DEC-003 (Dec 2, 2026):** Enforce Design-First (`P1-02` VP/CPO/CTO 60-Second Intuition Rule: Level-1 visual simplicity at `1280×800` ~640px; operational rigor at Level 2–3).
- **DEC-004 (Dec 2, 2026):** Strict RACI (`P1-03 v1.1`): Siraj = sole `A`; Gemini = Plane 1 Master Spec Lead; Muse/Bidu = Browser/Admin Ops & Independent Verifier; Astra = CI/Backend Integrator; Claude = Design + Code Builder; Grok = Scout.

## Current Handoff Queue (Exact Sequence)
1. **[DONE — Dec 2, 2026]** Execute Hour-0 Bootstrap (`MUSE-HOUR-0-BOOTSTRAP-RUNBOOK.md`): create public `sirajnazir/ivylevel-os`, enable `main` branch protection, create Linear Free workspace (`Ivylevel OS`) with 10 workflow states + `IVY-1`, connect Linear ↔ GitHub (PR merge → `Verify / Eval Gate`).
2. **[NOW — Step 2: Spec PR #1 Open — Gemini (`R`), Siraj (`A`)]** Open Spec PR #1 (`spec/ivy-5-os-mvp`) with `openspec/changes/ivy-1-os-mvp/` + CI workflows.
3. **[THEN — Astra (`R` tech spec) → Claude Design (`R` visual)]** Translate approved Spec PR #1 into responsive visual design (`1280×800`, `1440×900`, `390px`); Gemini checks; Siraj approves.
4. **[THEN — Claude Code / Astra (`R`)]** Open co-authored Build PR (`feat/ivy-1-os-mvp`) implementing Next.js 4-workspace UI against `data/os-state.json`; CI `eval-gate.yml` must pass.
5. **[THEN — Muse/Bidu (`A/R`)]** Independent Railway staging verification → Siraj approves `Release Review` & tags `v0.1.0`.

## Active Holds & Guardrails
- Zero PII in Git, Linear, or prompts (`STU-*` / `COA-*` only).
- Do not touch private `ivylevel-agentic-automation-v1.0` or live Railway coaching volumes from this repo.
- Plane 3 (AI coaching / `GP-ENGINE-001`) remains HELD.
