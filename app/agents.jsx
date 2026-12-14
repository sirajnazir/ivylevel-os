"use client";

import { useEffect, useRef, useState } from "react";
import { RoleGuide } from "./founder";
import { Icon } from "./icons";
import { SourceLink } from "./evidence";
import { agentStatus, readAgentStatus, requestAgentJob } from "./agent-runtime";
import { portfolioChoice } from "./okrs";

const source = "https://github.com/sirajnazir/ivylevel-os/blob/f5f3774bc5307a7f78b8e0ee92c832937bd554ba/";
const agents = [
  {
    id: "grok", name: "Grok", role: "Discovery scout", icon: "signal",
    job: "draft-signal-review", task: "Draft a review of new signals",
    purpose: "Find recurring problems and propose an experiment. The founder decides which idea advances.",
    check: "Compare experiments",
    inspect({ data, verdict }) {
      const tests = data.strategy.experiments;
      const stopped = tests.filter(row => row.status === "Stopped" || (verdict === "stop" && row.id === data.strategy.promotion.experimentId));
      return [stopped.length + " of " + tests.length + " experiments stopped. " + tests[0].evidence, tests.map(item => item.id).join(" · ")];
    },
    link: ["See experiments", "strategy", "experiments"],
  },
  {
    id: "gemini", name: "Gemini", role: "Specification lead", icon: "book",
    job: "draft-eval-contract", task: "Draft evaluation criteria",
    purpose: "Turn the requirement into a versioned product spec and AI evaluation contract. The founder approves changes to scope.",
    check: "Find evidence gaps",
    inspect({ data }) {
      const sample = data.execution.aiWork;
      const missing = sample.sourceCoverage.filter(row => row.status === "Missing");
      return [missing.length ? "Missing evidence · " + missing.map(row => row.label).join(", ") + "." : "No items marked missing in this sample.", sample.id];
    },
    link: ["Inspect AI evidence", "execution", "run", "inspect-ai-work"],
  },
  {
    id: "design", name: "Claude Design", role: "Product design", icon: "product",
    job: "draft-design-review", task: "Prepare a design review",
    purpose: "Make the customer problem, AI recommendation and human decision visible. The founder owns visual approval.",
    check: "Find decisions needing attention",
    inspect({ data }) {
      const stops = data.execution.contracts.filter(row => ["HOLD", "BLOCK"].includes(row.status));
      return [stops.map(row => row.name + " · " + row.summary).join(". ") || "No holds or blocks in these contracts.", stops.map(row => row.id).join(" · ") || "Evaluation contracts"];
    },
    link: ["See the handoffs", "execution", "journey"],
  },
  {
    id: "claude-code", name: "Claude Code", role: "Implementation", icon: "build",
    job: "draft-implementation-plan", task: "Draft an implementation plan",
    purpose: "Break approved work into code changes and propose a pull request. A builder cannot approve or independently verify its own change.",
    check: "Check roadmap scope",
    inspect(props) {
      const { plan, data } = props;
      const now = plan.focus.rows.filter(row => row.horizon === "Now");
      return [now.length + (now.length === 1 ? " current change" : " current changes") + " for student progress. " + portfolioChoice(props), data.strategy.roadmap[0].goal + " · Now"];
    },
    link: ["Inspect scope", "strategy", "roadmap", "roadmap-customer-progress"],
  },
  {
    id: "codex", name: "OpenAI Codex", alias: "Astra", role: "Build & CI", icon: "execution",
    job: "draft-build-review", task: "Review build inputs",
    purpose: "Implement the approved spec on a feature branch and collect build and browser checks. An independent reviewer checks the live experience.",
    check: "Find the next build gate",
    inspect({ data }) {
      const next = data.execution.pipeline.find(row => ["In progress", "Queued", "Blocked"].includes(row.status));
      return [next ? next.title + " · " + next.status + ". " + next.detail : "No queued or active gate recorded.", next?.id || "Delivery pipeline"];
    },
    link: ["Inspect build gates", "execution", "build", "delivery-pipeline"],
  },
  {
    id: "bidu", name: "Bidu / Muse", role: "Independent review", icon: "shield",
    job: "draft-verification-plan", task: "Prepare an independent review checklist",
    purpose: "Check the live build independently and record evidence for the founder. Only the founder can accept and release it.",
    check: "Check verification prerequisites",
    inspect({ data }) {
      const gate = data.execution.pipeline.find(row => row.title === "CI Eval Gate");
      return ["Automated gate · " + (gate?.status || "Unknown") + ". A live review and founder sign-off require separate receipts.", gate?.id || "Delivery pipeline"];
    },
    link: ["Inspect verification", "execution", "build", "pipeline-4"],
  },
];

export function AgentLink({ data, go }) {
  return (
    <button className="agent-link" onClick={() => go("execution", "agents", "agent-roster")}>
      <Icon name="ai" size={17}/>
      {data.recordedOn ? "Recorded roles" : "Agents · " + agents.length}
      <Icon name="arrow" size={15}/>
    </button>
  );
}

export function AgentSummary({ data, go, gatewayEnabled, localChecks = {} }) {
  if (data.recordedOn) return null;
  const count = Object.keys(localChecks).length;
  return (
    <section className="surface team-summary" aria-labelledby="team-summary-title">
      <div className="roster-header">
        <div className="section-intro">
          <h2 id="team-summary-title">Agent team</h2>
          <p>{gatewayEnabled ? "Open a role to check live activity." : "Live status unknown · No agent feed connected"}
            {count > 0 && " · Local checks run " + count + " of " + agents.length}</p>
        </div>
        <button className="button secondary" onClick={() => go("execution", "agents", "agent-roster")}>
          View team &amp; checks <Icon name="arrow" size={16}/>
        </button>
      </div>
      <ul>
        {agents.map(agent =>
          <li key={agent.id}>
            <button onClick={() => go("execution", "agents", "agent-" + agent.id)}>
              <Icon name={agent.icon} size={17}/>
              <strong>{agent.name}</strong>
              <span>{agent.role}</span>
            </button>
          </li>)}
      </ul>
    </section>
  );
}

function observedTime(iso) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "medium" });
}

function RecordedRoles({ data, go }) {
  return (
    <section className="surface role-history">
      <h2 id="agent-roster" tabIndex={-1}>Recorded roles</h2>
      <p>Contribution credits · {data.recordedOn}. Current agent status is unknown.</p>
      <dl className="op-credits">
        {data.execution.credits.map(({actor, contribution, gate}) =>
          <div key={actor}><dt>{actor}</dt><dd>{contribution}<span className="op-subtext">{gate}</span></dd></div>)}
      </dl>
      <button className="button secondary" onClick={() => go("execution", "build", "contribution-credits")}>Open original credits <Icon name="arrow" size={16}/></button>
    </section>
  );
}

function Roster(props) {
  const { go, gatewayEnabled, localChecks = {}, saveChecks } = props;
  const [selected, setSelected] = useState(() =>
    agents.find(agent => "agent-" + agent.id === props.target)?.id || null);
  const [feed, setFeed] = useState(null);
  const [clock, setClock] = useState(0);
  const [message, setMessage] = useState("");
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const used = useRef(new Set());

  async function refresh() {
    if (!gatewayEnabled || lock.current) return;
    setConfirm(null);
    lock.current = true;
    setBusy(true);
    setMessage("Checking agent activity…");
    try {
      const records = await readAgentStatus();
      setFeed(records);
      setClock(Date.now());
      setMessage("Operator gateway · Times shown in your local time zone.");
    } catch {
      setFeed(null);
      setMessage("Status unavailable. Live activity is unknown.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!gatewayEnabled) return;
    refresh();
    const timer = setInterval(() => setClock(Date.now()), 10000);
    return () => clearInterval(timer);
  }, [gatewayEnabled]);

  async function run(agent, status) {
    if (!gatewayEnabled || lock.current || confirm !== agent.id || !status.canRun) return;
    const token = agent.id + status.observed;
    if (used.current.has(token)) return;
    used.current.add(token);
    setConfirm(null);
    setBusy(true);
    lock.current = true;
    setMessage("Requesting a draft from " + agent.name + "…");
    try {
      await requestAgentJob(agent, feed, crypto.randomUUID());
      setMessage(agent.name + " · Request accepted. Refresh to check activity. Completion is unknown.");
    } catch {
      setMessage(agent.name + " · Request unconfirmed. Check the operator queue before retrying.");
    } finally {
      setFeed(null);
      setBusy(false);
      lock.current = false;
    }
  }

  function check(list) {
    const at = new Date().toISOString();
    saveChecks(Object.fromEntries(list.map(agent => {
      const [finding, record] = agent.inspect(props);
      return [agent.id, { finding, record, at }];
    })));
  }

  return (
    <section className="roster" aria-labelledby="agent-roster">
      <header className="roster-header">
        <div>
          <h2 id="agent-roster" tabIndex={-1}>Agent team</h2>
          <p>Choose an agent to see its role, limits and work.</p>
        </div>
        <button className="button primary" onClick={() => check(agents)}>
          <Icon name="flask" size={17}/> Run all local checks
        </button>
      </header>
      <div className="connection">
        <div role="status">{gatewayEnabled ? message || "Live status unknown" :
          <><strong>Live status unknown</strong> · PLACEHOLDER · No agent feed or live runner connected.</>}</div>
        {gatewayEnabled && <button className="button secondary" disabled={busy} onClick={refresh}>Refresh status</button>}
      </div>
      <RoleGuide go={go} target={props.target} agents={agents}/>
      <div className="surface agent-list">
        {agents.map(agent => {
          const open = selected === agent.id;
          const status = agentStatus(feed, agent, clock);
          const receipt = localChecks[agent.id];
          const canRun = status.canRun && !busy && !used.current.has(agent.id + status.observed);
          return (
            <article key={agent.id} className="agent" data-agent={agent.id}>
              <button className="agent-toggle" id={"agent-" + agent.id} aria-controls={"role-" + agent.id} aria-expanded={open}
                onClick={() => { setSelected(open ? null : agent.id); setConfirm(null); }}>
                <span className="agent-icon"><Icon name={agent.icon} size={20}/></span>
                <strong>{agent.name}{agent.alias && <span> · {agent.alias}</span>}</strong>
                <span className="agent-role">{agent.role}</span>
                <span className="live-state">Live · {status.label}{status.previous ? " (stale)" : ""}</span>
                <Icon name={open ? "down" : "angle"} size={18}/>
              </button>
              <div className="agent-detail" id={"role-" + agent.id} hidden={!open}>
                <div>
                  <p>{agent.purpose}</p>
                  <button className="roadmap-link" onClick={() => go(...agent.link.slice(1))}>{agent.link[0]} <Icon name="arrow" size={16}/></button>
                </div>
                <div>
                  <h3>{agent.task}</h3>
                  <p>{status.observed ? (status.previous ? "Last seen · " + status.previous + " · " : "Observed · ") + observedTime(status.observed) : "Last activity unknown"}</p>
                  {canRun && confirm === agent.id ? (
                    <div className="item-actions">
                      <p>Send this draft request to the operator queue? No example data or approval will be sent.</p>
                      <button className="button primary" onClick={() => run(agent, status)}>Confirm live request</button>
                      <button className="button secondary" onClick={() => setConfirm(null)}>Cancel</button>
                    </div>
                  ) : <button className="button secondary" disabled={!canRun} onClick={() => setConfirm(agent.id)}>Run live</button>}
                </div>
                <div>
                  <h3>{agent.check}</h3>
                  <p>Local rules · No AI call</p>
                  <button className="button secondary" onClick={() => check([agent])}>Run local check</button>
                </div>
              </div>
              {receipt && <div className="agent-receipt">
                <strong>{agent.check}</strong><p>{receipt.finding}</p>
                <span>Illustrative scenario · {receipt.record} · Checked locally {observedTime(receipt.at)}</span>
              </div>}
            </article>
          );
        })}
      </div>
      <div className="agent-notes">
        <p aria-live="polite">{Object.keys(localChecks).length ? Object.keys(localChecks).length + " local checks shown. " : ""}
          Local checks read the Dec 2, 2026 scenario in this tab. They do not call AI, verify a release or change an OKR.</p>
        <p>CI runs automated checks separately. The founder owns promotion and release.</p>
        <div className="item-actions">
          <SourceLink href={source + "AGENTS.md"}>Agent roster · Dec 2, 2026</SourceLink>
          <SourceLink href={source + "STATE.md"}>Role assignments</SourceLink>
          <button className="roadmap-link" onClick={() => go("execution","build","project-evidence")}>Build evidence <Icon name="arrow" size={15}/></button>
        </div>
      </div>
    </section>
  );
}

export default function Agents(props) {
  return props.data.recordedOn ? <RecordedRoles {...props}/> : <Roster key={props.target || "agents"} {...props}/>;
}
