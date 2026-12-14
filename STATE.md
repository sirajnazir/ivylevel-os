# Ivylevel OS · IVY-5 execution dashboard

**Updated 2026-12-13 16:58 PST · Builder snapshot** · [Linear IVY-5](https://linear.app/ivylevel/issue/IVY-5) · [Approved OpenSpec](openspec/changes/ivy-1-os-mvp/spec.md)

## Mission and scope
Run a one-person company from strategy to outcome. An executive should understand the business, AI work and human decisions in 60 seconds without a narrator.
Show one decision, its evidence, what it displaces, and what happened next across the four existing workspaces. Keep all interactive changes in the illustrative scenario.
Success requires the [six blocking checks](openspec/changes/ivy-1-os-mvp/eval-contract.json), a traceable handoff, independent live review, and founder acceptance.

## Evidence and progress
- [Spec #1](https://github.com/sirajnazir/ivylevel-os/pull/1) and [Build #2](https://github.com/sirajnazir/ivylevel-os/pull/2) merged Dec 2 PST. [Baseline automation](https://github.com/sirajnazir/ivylevel-os/actions/runs/47028540388) succeeded on `f5f3774b`. The previous open-PR entry was stale.
- Current branch `feat/ivy-5-founder-overview` · current build 3/4 = 75% implemented. Count one milestone each for the overview, decision flow, evidence trail and passing build plus browser checks. Baseline checks do not count toward this revision.
- Implemented the [overview](app/overview.jsx), [decision flow](app/decision.jsx) and [source trail](app/evidence.jsx). Local Next.js production build passed with Node 22.23.2.
- Checking automation in GitHub Actions. Local Playwright could not start its server (listen EPERM). Next are the automated result and PR review.
- Independent live verification for this revision is pending with Bidu / Muse. Founder visual approval, merge, acceptance and release are pending with Siraj.
- Outcome attainment is unknown. No measured comprehension test, time saved, or live customer outcomes. No app integrations write to external systems. No deployment.

## Locked Decisions (Do Not Re-Litigate Without Siraj)
- **DEC-001 (Dec 2, 2026):** Decouple Plane 1 into clean-slate public showcase repo `sirajnazir/ivylevel-os` (zero PII, zero coaching IP); keep Plane 2 live ops in private `ivylevel-agentic-automation-v1.0`; keep Plane 3 (AI coaching) HELD.
- **DEC-002 (Dec 2, 2026):** Bootstrap Plane 1 on **Linear Free ($0)** + **GitHub (`OpenSpec` + Actions)** + **Railway**; upgrade to PostHog/Promptfoo/Langfuse/Paperclip only when Strangler-Fig pain triggers hit.
- **DEC-003 (Dec 2, 2026):** Enforce Design-First (`P1-02` VP/CPO/CTO 60-Second Intuition Rule: Level-1 visual simplicity at `1280×800` ~640px; operational rigor at Level 2–3).
- **DEC-004 (Dec 2, 2026):** Strict RACI (`P1-03 v1.1`): Siraj = sole `A`; Gemini = Plane 1 Master Spec Lead; Muse/Bidu = Browser/Admin Ops & Independent Verifier; Astra = CI/Backend Integrator; Claude = Design + Code Builder; Grok = Scout.
