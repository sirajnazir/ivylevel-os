# Ivylevel OS · IVY-5 execution dashboard

**Updated 2026-12-13 17:39 PST · Builder snapshot** · [Linear IVY-5](https://linear.app/ivylevel/issue/IVY-5) · [Approved OpenSpec](openspec/changes/ivy-1-os-mvp/spec.md) · [PR #3](https://github.com/sirajnazir/ivylevel-os/pull/3)

## Mission and scope
Run a one-person company from strategy to outcome. An executive should understand the business, AI work and human decisions in 60 seconds without a narrator.
Trace the mission through strategy, OKRs, portfolio choices, product and engineering, AI review and learning. Show the role, status, operating limits and actions for each Plane 1 agent. Keep scenario decisions isolated from the dated snapshot.

## Evidence and progress
- [Original scope](https://github.com/sirajnazir/ivylevel-os/pull/1) and [initial build](https://github.com/sirajnazir/ivylevel-os/pull/2) merged Dec 2 PST.
- **Interface build · 5 of 5 milestones = 100%.** Shared OKR projection, mission-to-learning overview, grouped roadmap with return links, agent dashboard and expanded automated checks. This calculation covers the interface and its checks only.
- [Browser evaluation](https://github.com/sirajnazir/ivylevel-os/actions/runs/49192560688) on 625bffac passed all six checks and both mocked connection tests. [Context and hygiene](https://github.com/sirajnazir/ivylevel-os/actions/runs/49192560613) passed. The 1280×800 summary ends at 636px. The full mission, agent checks, promotion and reset paths passed at 1280 and 320px after the phone label fix.
- Local production build passed. Offline rendering checked 60 views, 92 record targets and six direct agent links. No fixture changes. The proposed customer target and two candidate measures are illustrative.
- Six project roles are visible. Local checks are deterministic. Live status is unknown. The operator must supply an authenticated [agent gateway](AGENT-CONNECTION.md) for real status and draft jobs. The public build makes no calls to agents.

## Current work and decisions
- Builder handoff · The interface is ready for visual review in [PR #3](https://github.com/sirajnazir/ivylevel-os/pull/3). [Current checks and preview packaging](https://github.com/sirajnazir/ivylevel-os/pull/3/checks) are tracked separately. No deployment or release.
- Next in order · Founder reviews the working mission, proposed OKRs and UI, then decides on merge. Bidu / Muse owns independent live verification after merge. Only the founder accepts and releases.
- Independent live verification is pending. Live agent availability and actual runs are unknown. Outcome attainment is unknown. No timed comprehension study, live customer lift or business outcome is on record.

## Locked Decisions (Do Not Re-Litigate Without Siraj)
- **DEC-001 (Dec 2, 2026):** Decouple Plane 1 into clean-slate public showcase repo `sirajnazir/ivylevel-os` (zero PII, zero coaching IP); keep Plane 2 live ops in private `ivylevel-agentic-automation-v1.0`; keep Plane 3 (AI coaching) HELD.
- **DEC-002 (Dec 2, 2026):** Bootstrap Plane 1 on **Linear Free ($0)** + **GitHub (`OpenSpec` + Actions)** + **Railway**; upgrade to PostHog/Promptfoo/Langfuse/Paperclip only when Strangler-Fig pain triggers hit.
- **DEC-003 (Dec 2, 2026):** Enforce Design-First (`P1-02` VP/CPO/CTO 60-Second Intuition Rule: Level-1 visual simplicity at `1280×800` ~640px; operational rigor at Level 2–3).
- **DEC-004 (Dec 2, 2026):** Strict RACI (`P1-03 v1.1`): Siraj = sole `A`; Gemini = Plane 1 Master Spec Lead; Muse/Bidu = Browser/Admin Ops & Independent Verifier; Astra = CI/Backend Integrator; Claude = Design + Code Builder; Grok = Scout.
