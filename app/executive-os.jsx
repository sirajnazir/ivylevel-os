"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Drawer from "./drawer";
import { Execution, Decisions } from "./operations";
import { Icon, Logo } from "./icons";
import { About, Sources } from "./evidence";
import { companyPlan } from "./okrs";
import Overview from "./overview";
import Strategy from "./strategy";

const SCENARIO = "illustrative_scenario";
const SNAPSHOT = "recorded_snapshot";
const MODE_LABELS = {
  [SCENARIO]: "Illustrative scenario",
  [SNAPSHOT]: "Recorded snapshot",
};

const WORKSPACES = {
  overview: { title: "Overview" },
  strategy: {
    title: "Strategy",
    tabs: {
      roadmap: "Company roadmap",
      experiments: "Ideas & experiments",
      priorities: "Priorities & capacity",
    },
    Panel: Strategy,
  },
  execution: {
    title: "Execution",
    tabs: { run: "Run", build: "Build", agents: "Contributors", journey: "Journey map" },
    Panel: Execution,
  },
  decisions: {
    title: "Decisions & Learning",
    shortTitle: "Decisions",
    tabs: {
      judgment: "For judgment",
      history: "Decisions and why",
      design: "Design choices",
      changes: "What changed",
    },
    Panel: Decisions,
  },
};

function initialView(data) {
  return {
    workspace: "overview",
    tabs: { strategy: "roadmap", execution: "run", decisions: "judgment" },
    verdict: null,
    localChecks: {},
    capacity: data.capacity,
  };
}

export default function ExecutiveOS({ modes, gatewayEnabled = false, startupHref = "/startup" }) {
  const [mode, setMode] = useState(SCENARIO);
  const [modeViews, setModeViews] = useState(() => ({
    [SCENARIO]: initialView(modes[SCENARIO]),
    [SNAPSHOT]: initialView(modes[SNAPSHOT]),
  }));
  const [drawer, setDrawer] = useState(null);
  const [focusRequest, setFocusRequest] = useState(null);
  const opener = useRef(null);
  const data = modes[mode];
  const view = modeViews[mode];
  const { title, tabs, Panel } = WORKSPACES[view.workspace];
  const promoted = view.verdict === "promote";
  const plan = useMemo(() => companyPlan(data, promoted), [data, promoted]);

  useEffect(() => {
    if (!focusRequest) return;

    const frame = requestAnimationFrame(() => {
      const element = document.getElementById(focusRequest.id);
      element?.scrollIntoView({ block: "center" });
      element?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [focusRequest]);

  function updateView(update) {
    setModeViews((previous) => ({
      ...previous,
      [mode]: { ...previous[mode], ...update(previous[mode]) },
    }));
  }

  function go(workspace, tab, target, origin) {
    updateView((previous) => ({
      workspace,
      tabs: tab ? { ...previous.tabs, [workspace]: tab } : previous.tabs,
    }));
    opener.current = null;
    setDrawer(null);
    setFocusRequest(target ? { id: target, origin } : null);
    if (!target) window.scrollTo(0, 0);
  }

  function changeMode(nextMode) {
    if (nextMode === mode) return;
    setMode(nextMode);
    setFocusRequest(null);
    window.scrollTo(0, 0);
  }

  function resetScenario() {
    setModeViews((previous) => ({ ...previous, [SCENARIO]: initialView(modes[SCENARIO]) }));
    setFocusRequest(null);
    window.scrollTo(0, 0);
  }

  function openDrawer(content) {
    if (!drawer && !opener.current) opener.current = document.activeElement;
    setDrawer(content);
  }

  function closeDrawer() {
    const control = opener.current;
    opener.current = null;
    setDrawer(null);
    requestAnimationFrame(() => control?.focus({ preventScroll: true }));
  }

  const props = {
    data,
    mode,
    openDrawer,
    go,
    promoted,
    plan,
    origin: focusRequest?.origin,
    gatewayEnabled,
    localChecks: view.localChecks,
    saveChecks: (checks) => {
      if (mode === SCENARIO) updateView(previous => ({ localChecks: { ...previous.localChecks, ...checks } }));
    },
    verdict: view.verdict,
    decide: (verdict, destination) => {
      if (mode !== SCENARIO) return;
      updateView(() => ({ verdict, localChecks: {} }));
      go(...destination);
    },
    capacity: view.capacity,
    target: focusRequest?.id,
  };

  return (
    <>
      <div
        data-app-surface
        data-mode={mode}
        inert={drawer ? true : undefined}
        onClickCapture={(event) => {
          opener.current = event.target.closest("[data-drawer-trigger]");
        }}
      >
        <header className="topbar">
          <div className="topbar-inner frame">
            <div role={Panel ? undefined : "heading"} aria-level={Panel ? undefined : 1} aria-label={Panel ? undefined : "Ivylevel OS"}>
              <button className="brand" onClick={() => go("overview")} type="button">
                <Logo /> Ivylevel OS
              </button>
            </div>
            <nav aria-label="Workspaces" className="workspace-nav">
              {Object.entries(WORKSPACES).map(([key, workspace]) => (
                <button
                  aria-current={view.workspace === key ? "page" : undefined}
                  className="workspace-tab"
                  key={key}
                  onClick={() => go(key)}
                  type="button"
                >
                  <Icon name={key} size={18}/>
                  <span className={workspace.shortTitle ? "full-tab-label" : undefined}>
                    {workspace.title}
                  </span>
                  {workspace.shortTitle && (
                    <span className="short-tab-label">{workspace.shortTitle}</span>
                  )}
                </button>
              ))}
            </nav>
            <div className="utilities">
              <button className="sources" type="button" data-drawer-trigger aria-label="Data sources" title="Data sources"
                onClick={() => openDrawer({ title: "Data sources", content: <Sources data={data} go={go} gatewayEnabled={mode === SCENARIO && gatewayEnabled}/> })}>
                <Icon name="database" size={18}/><span>Sources</span>
              </button>
              <button className="byline" data-drawer-trigger type="button" onClick={() =>
                openDrawer({ title: "About Ivylevel OS", content: <About go={go}/> })}>
                <span className="monogram" aria-hidden="true">S</span>By Siraj<Icon name="down" size={15}/>
              </button>
            </div>
          </div>
        </header>
        <main className="workbench frame" id={view.workspace}>
          <div className="identity">
            <div>
              {Panel ? <h1 className="workspace-heading">{title}</h1> : (
                <>
                  <div className="objective-label">
                    <span><Icon name="target" size={17}/> Company objective</span>
                    <button onClick={() => go("strategy", "roadmap", plan.focus.id)}>
                      All OKRs <Icon name="arrow" size={15}/>
                    </button>
                    <a className="agent-link" href={startupHref}>Startup OS <Icon name="arrow" size={15}/></a>
                  </div>
                  <h2 className="workspace-heading" data-company-objective>{plan.focus.title}</h2>
                </>
              )}
            </div>
            <div className="mode-ribbon" data-mode-ribbon>
              <nav aria-label="Data mode" className="mode-options">
                {Object.entries(MODE_LABELS).map(([key, label]) => (
                  <button aria-pressed={mode === key} className="mode-option" key={key}
                    onClick={() => changeMode(key)} type="button">
                    <Icon name={key === SCENARIO ? "flask" : "camera"} size={16}/>{label}
                  </button>
                ))}
              </nav>
              {mode === SCENARIO ? (
                <button className="reset" aria-label="Reset scenario" title="Reset scenario" onClick={resetScenario} type="button">
                  <Icon name="reset" size={18}/>
                </button>
              ) : <span className="snapshot-note">{data.recordedOn}</span>}
            </div>
          </div>
          {Panel ? (
            <>
              <nav aria-label={title + " views"} className="workspace-subnav">
                {Object.entries(tabs).map(([key, label]) => (
                  <button
                    aria-pressed={view.tabs[view.workspace] === key}
                    className="subnav-tab"
                    key={key}
                    onClick={() => go(view.workspace, key)}
                    type="button"
                  >
                    {label}
                  </button>
                ))}
              </nav>
              <Panel
                {...props}
                key={mode + ":" + view.workspace}
                tab={view.tabs[view.workspace]}
                setCapacity={(capacity) => {
                  if (mode === SCENARIO) updateView(() => ({ capacity, localChecks: {} }));
                }}
              />
            </>
          ) : <Overview {...props} key={mode} />}
        </main>
      </div>
      {drawer && <Drawer close={closeDrawer} drawer={drawer} mode={MODE_LABELS[mode]} />}
    </>
  );
}
