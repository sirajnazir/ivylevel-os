# Ivylevel OS · IVY-5 execution dashboard

**Updated 2026-12-13 17:33 PST · Builder snapshot** · [Linear IVY-5](https://linear.app/ivylevel/issue/IVY-5) · [Approved OpenSpec](openspec/changes/ivy-1-os-mvp/spec.md) · [PR #3](https://github.com/sirajnazir/ivylevel-os/pull/3)

## Mission and scope
Run a one-person company from strategy to outcome. An executive should understand the business, AI work and human decisions in 60 seconds without a narrator.
Trace the mission through strategy, OKRs, portfolio choices, product and engineering, AI review and learning. Show the role, status, operating limits and actions for each Plane 1 agent. Keep scenario decisions isolated from the dated snapshot.

## Evidence and progress
- [Original scope](https://github.com/sirajnazir/ivylevel-os/pull/1) and [initial build](https://github.com/sirajnazir/ivylevel-os/pull/2) merged Dec 2 PST.
- [Previous PR #3 iteration](https://github.com/sirajnazir/ivylevel-os/actions/runs/49189533106) passed all six checks. The first founder overview, decision flow, evidence trail and automation were complete at 4d46c592.
- Expanded revision · **4 of 5 build milestones = 80%**. Shared OKR projection, mission-to-learning overview, connected roadmap and agent dashboard are implemented. Fifth milestone is passing the expanded automated browser suite.
- Local production build passed. The offline render check resolved 92 link targets in 60 views across five mode / decision states. The two mocked [connection tests](tests/agent-runtime.test.js) passed.
- [First browser run](https://github.com/sirajnazir/ivylevel-os/actions/runs/49191998519) passed 5 of 6 checks. Executive summary ended at 636px. The new navigation test could not find the Mission label. Added explicit accessible names, direct agent links and coverage. Running the full suite again. Next are founder visual review, merge decision, independent live review and release review, in that order.
- Six assigned roles are visible. Local checks are deterministic and scenario-only. Status is unknown without an authenticated [operator connection](AGENT-CONNECTION.md). No gateway or real model calls are configured.
- Independent live review is pending with Bidu / Muse. Siraj owns visual review, merge, acceptance and release.
- Outcomes remain unknown. No timed comprehension study, live student results or business impact measurements. No real-world actions or deployment.

## Locked Decisions (Do Not Re-Litigate Without Siraj)
- **DEC-001 (Dec 2, 2026):** Decouple Plane 1 into clean-slate public showcase repo `sirajnazir/ivylevel-os` (zero PII, zero coaching IP); keep Plane 2 live ops in private `ivylevel-agentic-automation-v1.0`; keep Plane 3 (AI coaching) HELD.
- **DEC-002 (Dec 2, 2026):** Bootstrap Plane 1 on **Linear Free ($0)** + **GitHub (`OpenSpec` + Actions)** + **Railway**; upgrade to PostHog/Promptfoo/Langfuse/Paperclip only when Strangler-Fig pain triggers hit.
- **DEC-003 (Dec 2, 2026):** Enforce Design-First (`P1-02` VP/CPO/CTO 60-Second Intuition Rule: Level-1 visual simplicity at `1280×800` ~640px; operational rigor at Level 2–3).
- **DEC-004 (Dec 2, 2026):** Strict RACI (`P1-03 v1.1`): Siraj = sole `A`; Gemini = Plane 1 Master Spec Lead; Muse/Bidu = Browser/Admin Ops & Independent Verifier; Astra = CI/Backend Integrator; Claude = Design + Code Builder; Grok = Scout.
