# Ivylevel OS · IVY-5 execution dashboard

**Updated 2026-12-13 17:07 PST · Builder snapshot** · [Linear IVY-5](https://linear.app/ivylevel/issue/IVY-5) · [Approved OpenSpec](openspec/changes/ivy-1-os-mvp/spec.md)

## Mission and scope
Run a one-person company from strategy to outcome. An executive should understand the business, AI work and human decisions in 60 seconds without a narrator.
Show one decision, its evidence, what it displaces, and what happened next across the four existing workspaces. Keep all interactive changes in the illustrative scenario.
Success requires the [six blocking checks](openspec/changes/ivy-1-os-mvp/eval-contract.json), a traceable handoff, independent live review, and founder acceptance.

## Evidence and progress
- [Spec #1](https://github.com/sirajnazir/ivylevel-os/pull/1) and [Build #2](https://github.com/sirajnazir/ivylevel-os/pull/2) merged Dec 2 PST. [Baseline automation](https://github.com/sirajnazir/ivylevel-os/actions/runs/47028540388) succeeded on `f5f3774b`. The previous open-PR entry was stale.
- [PR #3](https://github.com/sirajnazir/ivylevel-os/pull/3) on `feat/ivy-5-founder-overview` · build completion **4/4 = 100%** for this UI revision. Count one milestone each for the overview, decision flow, evidence trail and passing build plus browser checks. Baseline checks do not count toward this revision.
- Implemented the [overview](app/overview.jsx), [decision flow](app/decision.jsx) and [source trail](app/evidence.jsx). Local Next.js production build passed with Node 22.23.2.
- [First browser run](https://github.com/sirajnazir/ivylevel-os/actions/runs/49188553549) passed 4/6. Fixed the 320px overflow and gave roadmap and build actions exact accessible names. Local Playwright could not start its server (listen EPERM).
- [App revision 452842e1](https://github.com/sirajnazir/ivylevel-os/commit/452842e130dc0524ee7ecd415a91ab3f8bf0c5f0) passed [all 6 Playwright checks](https://github.com/sirajnazir/ivylevel-os/actions/runs/49189033905) and [context and privacy CI](https://github.com/sirajnazir/ivylevel-os/actions/runs/49189033885) on Dec 13, 2026 PST. At 1280×800 the last required row ended at 697.25px, within the 704px contract limit.
- Tested at 1440, 1280, 390 and 320px. The suite includes keyboard focus, promotion/revision/stop, direct receipt review, linked work, snapshot isolation and reset.
- Current work is the dashboard handoff. [Latest PR checks](https://github.com/sirajnazir/ivylevel-os/pull/3/checks) include any subsequent documentation changes.
- Pending in order are founder visual and merge review, independent live verification, release review, then measuring 60-second comprehension.
- Independent live verification for this revision is pending with Bidu / Muse. Founder visual approval, merge, acceptance and release are pending with Siraj.
- Outcome attainment is unknown. No measured comprehension test, time saved, or live customer outcomes. No app integrations write to external systems. No deployment.

## Product choices
- Keep the four workspaces. Bring one founder decision forward and put the evidence and cost one click away.
- Preserve a read-only, dated GitHub baseline separate from both fixtures. Show missing results as unknown. A release tag cannot stand in for acceptance.
- Keep the existing owners and checks. The interface does not operate agents, run paid tests, handle private records or release products.

## Locked Decisions (Do Not Re-Litigate Without Siraj)
- **DEC-001 (Dec 2, 2026):** Decouple Plane 1 into clean-slate public showcase repo `sirajnazir/ivylevel-os` (zero PII, zero coaching IP); keep Plane 2 live ops in private `ivylevel-agentic-automation-v1.0`; keep Plane 3 (AI coaching) HELD.
- **DEC-002 (Dec 2, 2026):** Bootstrap Plane 1 on **Linear Free ($0)** + **GitHub (`OpenSpec` + Actions)** + **Railway**; upgrade to PostHog/Promptfoo/Langfuse/Paperclip only when Strangler-Fig pain triggers hit.
- **DEC-003 (Dec 2, 2026):** Enforce Design-First (`P1-02` VP/CPO/CTO 60-Second Intuition Rule: Level-1 visual simplicity at `1280×800` ~640px; operational rigor at Level 2–3).
- **DEC-004 (Dec 2, 2026):** Strict RACI (`P1-03 v1.1`): Siraj = sole `A`; Gemini = Plane 1 Master Spec Lead; Muse/Bidu = Browser/Admin Ops & Independent Verifier; Astra = CI/Backend Integrator; Claude = Design + Code Builder; Grok = Scout.
