import { Icon } from "./icons";

const repository = "https://github.com/sirajnazir/ivylevel-os";
const revision = "f5f3774bc5307a7f78b8e0ee92c832937bd554ba";
const record = repository + "/blob/" + revision;
const spec = record + "/openspec/changes/ivy-1-os-mvp";

const evidence = [
  ["Scope", "Spec lead · Dec 2, 2026", "The four workspaces and evaluation criteria were merged in PR #1.", "/pull/1"],
  ["Build", "OpenAI Codex · Dec 2, 2026", "PR #2 merged at " + revision.slice(0, 8) + ".", "/pull/2"],
  ["Automated checks", "GitHub Actions · Dec 2, 2026", "Playwright passed on that merge. This checkpoint covers the baseline only.", "/actions/runs/47028540388"],
  ["Independent live check", "Bidu / Muse · Date unknown", "Unknown. No signed live review is attached here."],
  ["Founder acceptance", "Founder · Date unknown", "Unknown. The tag alone does not establish a sign-off."],
  ["Version", "GitHub · Tag date unknown", "The v0.1.0 tag points to the same merge. Runtime status is unknown.", "/tree/v0.1.0"],
];

export function SourceLink({ href, children }) {
  return <a className="source-link" target="_blank" href={href} rel="noopener noreferrer">{children}<Icon name="diagonal" size={16}/></a>;
}

export function Receipts() {
  return (
    <div className="receipts">
      <span className="eyebrow">GitHub · Historical record · Pacific time</span>
      <p>IVY-5 · Executive workspace, v0.1.0. Captured Dec 13, 2026. Newer changes are outside this record.</p>
      <ol className="source-list">
        {evidence.map(([label, actor, detail, path]) => (
          <li key={label}>
            <strong>{label}</strong>
            <span>{actor}</span>
            <p>{detail}</p>
            {path && <SourceLink href={repository + path}>View {label.toLowerCase()} record</SourceLink>}
          </li>
        ))}
      </ol>
      <SourceLink href={spec + "/eval-contract.json"}>Read the six automated checks</SourceLink>
    </div>
  );
}

export function Sources({ data, go, gatewayEnabled }) {
  return (
    <div className="receipts">
      <span className="eyebrow">{data.recordedOn ? "Recorded snapshot · " + data.recordedOn : "Illustrative scenario · Dec 2, 2026"}</span>
      <p>{data.recordedOn
        ? "This read-only example preserves a separate fixture. Its figures are historical and cannot establish current performance."
        : "All milestones, experiments, checks and choices in this scenario use synthetic records. Changes stay in this tab until you reset or reload."}</p>
      <SourceLink href={record + "/data/os-state.json"}>View source data</SourceLink>
      <h3>Project evidence</h3>
      <p>Review the original build and its dated GitHub records separately from the example.</p>
      <button className="button secondary" onClick={() => go("execution", "build", "project-evidence")}>Open build evidence <Icon name="arrow" size={16}/></button>
      <h3>Live sources</h3>
      {!data.recordedOn && <button className="roadmap-link" onClick={() => go("execution", "agents", "agent-roster")}>View agents <Icon name="arrow" size={16}/></button>}
      <p className="muted">{gatewayEnabled ? "The agent view checks the operator gateway. Other live feeds are disconnected." : "PLACEHOLDER · No live feeds connected"}</p>
      <dl className="detail-list">
        {["Linear queue", "Agent activity", "Experiment results", "Customer outcomes", "Spend and revenue"].map(name =>
          <div key={name}><dt>{name}</dt><dd>{name === "Agent activity" && gatewayEnabled ? "See agent view" : "Unknown"}</dd></div>)}
      </dl>
    </div>
  );
}

export function About({ go }) {
  return (
    <>
      <p className="eyebrow">By Siraj · Strategy to outcomes, with AI and human judgment</p>
      <p>Ivylevel helps students prepare for college. This workspace shows how one founder can use AI to test ideas, deliver changes and track student progress.</p>
      <dl className="detail-list about-roles">
        <div><dt>AI agents</dt><dd>Investigate a problem, propose a test and build to an agreed specification.</dd></div>
        <div><dt>Independent reviewer</dt><dd>Check the live experience after automation passes.</dd></div>
        <div><dt>Founder</dt><dd>Decide what gets funded, approve scope and decide when to release.</dd></div>
      </dl>
      <p>Try the example, then inspect the separate GitHub record for the original build.</p>
      <button className="button primary" onClick={() => go("strategy", "experiments")}>Explore the experiments <Icon name="arrow" size={16}/></button>
      <SourceLink href={spec + "/spec.md"}>Read the product specification</SourceLink>
    </>
  );
}
