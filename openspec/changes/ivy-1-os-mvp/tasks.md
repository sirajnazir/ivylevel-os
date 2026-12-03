# Implementation Tasks: `ivy-1-os-mvp`

- **Linear Issue (by title):** `Plane 1 4-Workspace Executive UI & Eval Gate`
- **Eval Contract:** `openspec/changes/ivy-1-os-mvp/eval-contract.json`

## Task Checklist
1. [ ] **Data Fixture (`data/os-state.json`):** Populate sanitized `illustrative_scenario` (1/3/6/6 metrics, 7 seed priorities, `SIM-EXP-01` + stopped `SIM-EXP-02`, 3 eval contracts, `Inspect AI work` coach-brief correction, Contribution Credits) and separate `recorded_snapshot` payload with zero PII.
2. [ ] **App Shell & Overview:** Implement Next.js + Tailwind app using Ivylevel brand tokens (`#45071E`, `#641432`, `#FF4A23`, `#F7F5F4`), ~640px above-the-fold Overview at `1280×800`, single-line mode ribbon, `By Siraj` About drawer, independent macro disclosure, and `Scenario | Recorded snapshot` toggle.
3. [ ] **Strategy Workspace:** Build expandable `Company roadmap` table (default), `Ideas & experiments` with interactive Promotion flow (`SIM-EXP-01` → `SIM-DEC-01` → `SIM-WORK-01` + displaced `SIM-POLISH-01`), and `Priorities & capacity` (7 seed rows + `Scenario extension — not scored` lane + steppers + shared change-impact brief).
4. [ ] **Execution & Decisions Workspaces:** Build `Run` (9-step dual-authority path + `Inspect AI work` drawer), `Build` (spec-driven pipeline + Contribution Credits), `Journey map`, and `Decisions & Learning` (`For judgment`, `Decisions and why`, `Design choices`, `What changed`).
5. [ ] **Accessibility, Responsive & CI Eval Gate:** Implement `aria-modal`/Tab-trap/Escape/focus-restore, in-app deep-link scroll+focus, `≥44×44px` controls, `≥14px` phone tab labels (`390px`/`320px`), and Playwright `sweep.js` wired into `.github/workflows/eval-gate.yml` enforcing all 6 `BLOCK` checks in `eval-contract.json`.
6. [ ] **Update `STATE.md` & Open Co-Authored Build PR:** Update `STATE.md` (<100 lines), open `feat/ivy-1-os-mvp` PR linked to the Linear issue, confirm green CI, and hand off to **Muse/Bidu** at `Verify / Eval Gate`.
