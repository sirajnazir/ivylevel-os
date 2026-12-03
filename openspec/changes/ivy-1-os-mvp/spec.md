# Specification: `ivy-1-os-mvp` — Ivylevel OS 4-Workspace Executive MVP

- **Linear Issue (by title):** `Plane 1 4-Workspace Executive UI & Eval Gate`
- **Target Repo:** `sirajnazir/ivylevel-os`
- **Version:** `v1.0` (December 2, 2026)
- **Author (`R`):** Gemini · **Approver (`A`):** Siraj

## 1. UX Mandate — The VP / CPO / CTO 60-Second Intuition Rule
- **Level 1 (0–60s, no narrator, no scroll at `1280×800`):** Immediately communicate what this one-person AI-native company does (`Ivylevel OS — Strategy to outcomes, with AI and human judgment · By Siraj`), Customer North Star (`68% · 17 of 25 original agreed milestones`), Business / Product & Service / Execution macro summaries, `1 receipt unresolved`, and named contracts (`Notification PASS · Preparation HOLD · Completion BLOCK`).
- **Level 2–3 (1–2 clicks deep):** Counting rules, raw run IDs, eval matrices, AI-vs-human corrections, and source coverage live inside clean disclosure drawers.

## 2. Four Workspaces (Strict Single-Home Ownership)
1. **Overview:** Top bar (`56px`) + single-line mode ribbon (`32px`) + compact identity strip (`52px` with `By Siraj` About drawer trigger + `Explore company roadmap` & `Follow the build` links) + horizontal North Star band (`148px`, CTA = `See milestone breakdown`) + 3-col supporting macro row (`196px`) + compact Attention Strip (`112px`) — total `~640px` fitting above the fold at `1280×800`. Selected Lifecycle Trail card sits immediately below the fold.
2. **Strategy:** Default = **Company roadmap** (1 compact expandable table: `Goal → Capability → Increment → Build/Run/Outcome`, horizons `Now / Next / Later / Undated`, many-to-many `Supports:` tags). Sibling subviews: **Ideas & experiments** (`SIM-EXP-01` candidate + `SIM-EXP-02` stopped alternative + `Prepare promotion decision`) and **Priorities & capacity** (3 hard gates + 7 seeded scored priorities with inputs in row disclosure + separate `Scenario extension — not scored` lane + capacity bars + shared change-impact brief; zero duplicate Goal/Horizon strips).
3. **Execution:** Default = **Run** (9-step case path with Dual Authority Fork: `Within Accepted Scope` internal notice auto-executes vs. `Reserved Human Judgment` coach brief held) + **Build** (Requirement → Spec PR → Multi-Agent Build PR → CI Eval Gate → Independent Verify → Release Review → Deploy, with Contribution Credits) + secondary **Journey map** + **Inspect AI work** drawer (`SIM-EVAL-02 HOLD`: 18/20 grounded, 16/20 useful; highlighted unsupported claim + qualified human coach correction).
4. **Decisions & Learning:** Default = **For judgment** (ready + work-needed queues together; packet leads with Recommendation, Decision Owner, Key Evidence/Gap, Trade-Off Options + Displaced Work, Next Executor) + **Decisions and why**, **Design choices**, **What changed** (linking lessons back to next `Strategy → Roadmap` question).

## 3. Data & Interaction Contract
- Single flat read contract (`data/os-state.json` or `GET /api/os-state`) supporting `illustrative_scenario`, `recorded_snapshot`, and future `connected_live` modes.
- Promotion creates exactly 1 linked increment (`SIM-WORK-01`) in `Scenario extension — not scored` without mutating the 7 seed priorities or `recorded_snapshot`. Repeat clicks never duplicate. `Reset scenario` restores the initial fixture cleanly across all 4 workspaces.
- Responsive phone (`390px`/`320px`): fixed bottom 4-tab bar (`Overview`, `Strategy`, `Execution`, `Decisions`, `≥14px`), Attention Strip promoted above macro cards, stacked roadmap cards, full-screen drawers with sticky `← Back`.
- Accessibility: every interactive control `≥44×44px` (width AND height), `aria-modal="true"`, background `inert`, Tab/Shift+Tab trap, Escape close, focus restore, and in-app deep links expand + scroll + focus exact target.
