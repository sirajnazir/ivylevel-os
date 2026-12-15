# Ivylevel OS · IVY-5 execution dashboard

**Updated 2026-12-14 23:23 PST · Builder snapshot** · [Linear IVY-5](https://linear.app/ivylevel/issue/IVY-5) · [OpenSpec](openspec/changes/ivy-1-os-mvp/spec.md) · [PR #3](https://github.com/sirajnazir/ivylevel-os/pull/3)

## Mission
Help one founder run a business from strategy to outcome with a team of agents. Within 60 seconds the founder should see the current phase, the work produced and the one decision that needs them.

## Active scope
The founder’s Startup OS v0.1 revision consolidates the business into Discover, Build and Run & grow. A Chief of Staff routes work to ten specialists. Platform contributors belong in engineering records. Each worker must consume a real input, make inspectable output, and wait for the right evidence before moving on.
- **Build · 5/5 milestones = 100% of this scoped iteration.** This measures implementation only. The broader pilot in Startup OS v0.1 remains incomplete.
- **Automated checks passed** · [Playwright, 6/6 gates](https://github.com/sirajnazir/ivylevel-os/actions/runs/49198798521) and [privacy and context bundle](https://github.com/sirajnazir/ivylevel-os/actions/runs/49198798542) at [da85bec](https://github.com/sirajnazir/ivylevel-os/commit/da85becb76e1d5ac3a755ec7d9d9e8ce98f5ef4e). [Latest PR checks](https://github.com/sirajnazir/ivylevel-os/pull/3/checks).
- **Founder review** · Start at `/startup` or open `Startup-OS.html` from the [review files](https://github.com/sirajnazir/ivylevel-os/actions/runs/49198798521/artifacts/16711796197). Run discovery, review the test, try the example numbers and inspect the private prototype. Choose **Use my idea** for a separate private brief.

| Milestone | Builder evidence |
| --- | --- |
| 1. Route business work | [Coordinator](app/startup/coordinator.js) and [workers](app/startup/workers.js) · Example run produced 17 records across 11 roles and four founder actions, then accepted a new observation. |
| 2. Protect decisions | [Fixed rules](app/startup/rules.js) · Practice 6 payments in 600 visits cleared the confidence threshold at 86.7%. Low demand, overspending, unsupported claims, version mismatches and duplicate decisions are covered by tests. |
| 3. Simplify the workspace | [Founder app](app/startup/startup.jsx) · Today, Plan, Team and Decisions at `/startup`. Platform contributors moved under Execution in the separate company view at `/`. |
| 4. Save work and isolate drafting | [Local state](app/startup/use-team.jsx) and [optional device model](app/startup/device.js) · Reload and resume passed in Chromium. The model interface passed with a stub. Live model generation remains unconfirmed. |
| 5. Build and test | `npm run build` generated both routes. `npm run preview:offline` built two independent HTML files. `node --test tests/*.test.js` passed 11/11. [Browser checks](tests/startup-browser.mjs) passed at 1280, 390 and 320 px for a private brief, pause and reload, founder gates and the full offline practice loop with a prototype download. |

## As-built specification
- **Builder review complete · 4/4 documentation checks = 100%.** Matched the HTML to the build, replayed the embedded workflow, traced product behavior to source and inspected the rendered reference. No application code changed.
- **Evidence** · The 887,249-byte HTML matched the local build byte for byte. The practice run produced 17 records before the learning step and 23 by the next test review. All 13 demand cases matched the separate reference calculator in a JavaScript harness. All 11 repository tests passed again. Checked all 19 PDF pages, section links and source references.
- **Boundaries** · The specification covers [f872724](https://github.com/sirajnazir/ivylevel-os/commit/f87272446779197b499505d45f2b8f67e8434005) and its [browser results](https://github.com/sirajnazir/ivylevel-os/actions/runs/49199342745). The separate reference calculator still needs a visual browser check. Local browser launch was unavailable.

## Current work and next gates
- **In review** · IVY-5 [PR #3](https://github.com/sirajnazir/ivylevel-os/pull/3). The [first browser pass](https://github.com/sirajnazir/ivylevel-os/actions/runs/49198201993) exposed a premature demand lookup before test approval. Corrected the lookup and extended coverage to research and repeat use. The rerun passed. No active code blocker remains for this local workflow.
- **Next, in order** · Founder reviews the simplified workflow and owns merge. Bidu / Muse independently checks the merged build live. Founder acceptance and release are separate and pending.
- **Limits** · Rules and templates work locally. Browser model availability is unknown. Research compares anonymous notes from the brief, excluding duplicate text. The next cycle can use founder-reported repeat buyers. No live research feed, checkout, publishing, spending or customer messages. These integrations require separate setup and founder authorization.
- **Independent live verification** · Pending. No deployment or founder acceptance is recorded for this iteration.
- **Outcome** · Comprehension within 60 seconds, paid demand and repeat use are unknown. The practice example supplies no customer evidence.

## Locked Decisions (Do Not Re-Litigate Without Siraj)
- **DEC-001 (Dec 2, 2026):** Decouple Plane 1 into clean-slate public showcase repo `sirajnazir/ivylevel-os` (zero PII, zero coaching IP); keep Plane 2 live ops in private `ivylevel-agentic-automation-v1.0`; keep Plane 3 (AI coaching) HELD.
- **DEC-002 (Dec 2, 2026):** Bootstrap Plane 1 on **Linear Free ($0)** + **GitHub (`OpenSpec` + Actions)** + **Railway**; upgrade to PostHog/Promptfoo/Langfuse/Paperclip only when Strangler-Fig pain triggers hit.
- **DEC-003 (Dec 2, 2026):** Enforce Design-First (`P1-02` VP/CPO/CTO 60-Second Intuition Rule: Level-1 visual simplicity at `1280×800` ~640px; operational rigor at Level 2–3).
- **DEC-004 (Dec 2, 2026):** Strict RACI (`P1-03 v1.1`): Siraj = sole `A`; Gemini = Plane 1 Master Spec Lead; Muse/Bidu = Browser/Admin Ops & Independent Verifier; Astra = CI/Backend Integrator; Claude = Design + Code Builder; Grok = Scout.
