import { Icon } from "./icons";

// Only the scenario proposes new OKR wording. The dated snapshot keeps its recorded goals.
// An item has one primary goal. Its other "supports" links never add to totals.
const scenarioObjectives = {
  "Customer milestone progress": {
    title: "Help students finish their college milestones",
    short: "Student progress",
  },
  "Trustworthy delivery": {
    title: "Make delivery decisions trustworthy",
    short: "Reliable decisions",
  },
  "Sustainable operating capacity": {
    title: "Keep reviews manageable as work grows",
    short: "Review capacity",
  },
};

const horizons = ["Now", "Next", "Later", "Undated"];

function keyResult(data, goal, isNorthStar) {
  if (isNorthStar) {
    const { achieved, original } = data.overview.northStar;
    const known = Number.isInteger(achieved) && Number.isInteger(original)
      && original > 0 && achieved >= 0 && achieved <= original;
    return {
      label: data.recordedOn ? "Recorded milestone completion" : "Verify completion of every agreed milestone",
      value: known ? achieved + " of " + original : "Unknown",
      note: known ? original - achieved + " remaining" : "No valid count recorded",
      percent: known ? Math.round(100 * achieved / original) : null,
      scope: data.recordedOn ? "Recorded measure" : "Proposed key result",
      source: "Original milestone agreement",
      target: !data.recordedOn && known ? "All " + original + " agreed milestones (proposed)" : "Unknown",
    };
  }
  if (!data.recordedOn && goal === "Trustworthy delivery") {
    const sample = data.execution.aiWork;
    const validSample = Number.isInteger(sample?.total) && sample.total > 0
      && Number.isInteger(sample.grounded) && sample.grounded >= 0 && sample.grounded <= sample.total;
    return {
      label: "Increase the share of AI claims backed by evidence",
      value: validSample ? sample.grounded + " of " + sample.total : "Unknown",
      note: validSample ? "One brief · Target unset" : "No valid sample",
      scope: "Proposed key result",
      source: "AI review sample",
      target: "Unknown",
      detail: "Only one brief was reviewed. A company-wide rate and target have yet to be recorded.",
      link: ["Inspect the AI review", "execution", "run", "inspect-ai-work"],
    };
  }
  if (!data.recordedOn && goal === "Sustainable operating capacity") {
    return {
      label: "Reduce the time spent resolving missing evidence",
      value: "Unknown",
      note: "No timing data",
      scope: "Proposed key result",
      source: "No handoff times recorded",
      target: "Unknown",
      detail: "Record review time per handoff before setting a target. Available delivery slots only describe capacity.",
      link: ["See delivery capacity", "strategy", "priorities", "delivery-capacity"],
    };
  }
  return {
    label: "Key result not recorded", value: "Unknown", note: "No measure recorded",
    scope: "Missing key result", source: "No measurement in this snapshot", target: "Unknown",
    detail: "This record describes the planned work. It includes no outcome measure.",
  };
}

export function companyPlan(data, promoted = false) {
  const { roadmap, promotion } = data.strategy;
  const items = [...roadmap];
  if (promoted && promotion && !data.recordedOn) items.push(promotion.roadmapItem);
  const groups = new Map();
  for (const item of items) {
    if (!groups.has(item.goal)) groups.set(item.goal, []);
    groups.get(item.goal).push(item);
  }
  const objectives = [...groups.entries()].map(([goal, rows], index) => {
    const isNorthStar = rows.some(row => row.id === "roadmap-customer-progress");
    const display = !data.recordedOn && scenarioObjectives[goal];
    const products = new Map();
    rows.sort((a, b) => horizons.indexOf(a.horizon) - horizons.indexOf(b.horizon));
    for (const row of rows) {
      if (!products.has(row.capability)) products.set(row.capability, []);
      products.get(row.capability).push(row);
    }
    return {
      id: "objective-" + (index + 1), number: index + 1, goal,
      title: display?.title || goal, short: display?.short || goal,
      horizon: rows[0].horizon, rows, products: [...products.entries()],
      isNorthStar, result: keyResult(data, goal, isNorthStar),
    };
  });
  const focus = objectives.find(objective => objective.isNorthStar);
  const active = objectives.filter(objective => objective.horizon === "Now");
  const source = data.recordedOn ? "Recorded snapshot · " + data.recordedOn : "Illustrative scenario · Dec 2, 2026";
  return {
    objectives, active, focus, items, source,
    mission: data.recordedOn ? "Mission not recorded" : "Help students turn college plans into progress they can show.",
    strategy: data.recordedOn ? focus.rows[0].detail : "Ask for evidence early. Let a person confirm completion.",
    capabilityCount: new Set(items.map(item => item.capability)).size,
    parentOf: id => objectives.find(obj => obj.rows.some(row => row.id === id)),
  };
}

export function ResultEvidence({ objective, data, plan, go }) {
  const result = objective.result;
  const star = objective.isNorthStar ? data.overview.northStar : null;
  return (
    <>
      <p className="eyebrow">{objective.title}</p>
      <h3 className="result-title">{result.label}</h3>
      <dl className="detail-list result-facts">
        <div><dt>Observed</dt><dd>{result.value}</dd></div>
        <div><dt>Target</dt><dd>{result.target}</dd></div>
        <div><dt>Baseline</dt><dd>Unknown</dd></div>
        <div><dt>Due date</dt><dd>Unknown</dd></div>
      </dl>
      <p>{star ? star.countingRule : result.detail}</p>
      {star && (
        <dl className="detail-list milestones">
          {star.milestones.map(({ label, completed, total }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{completed} of {total}</dd>
              <progress aria-label={label} value={completed} max={total}/>
            </div>
          ))}
        </dl>
      )}
      <p className="evidence-source">{result.source} · {plan.source}</p>
      {result.link && <button className="button secondary" onClick={() => go(...result.link.slice(1))}>
        {result.link[0]} <Icon name="arrow" size={16}/>
      </button>}
      {star && <button className="button secondary" onClick={() => go("strategy", "roadmap", "roadmap-customer-progress")}>
        Open customer progress on the roadmap <Icon name="arrow" size={16}/>
      </button>}
    </>
  );
}

export function showResult(props, objective) {
  props.openDrawer({
    title: objective.isNorthStar ? "Milestone breakdown" : "Key result evidence",
    content: <ResultEvidence {...props} objective={objective}/>,
  });
}

export function RoadmapLink({ plan, go, itemId, label }) {
  const objective = plan.parentOf(itemId);
  if (!objective) return null;
  return (
    <button className="roadmap-link" onClick={() => go("strategy", "roadmap", itemId)}>
      <Icon name="left" size={16}/>
      <span>{label || "Roadmap"} · {objective.short}</span>
    </button>
  );
}

export function portfolioChoice({data, verdict}) {
  if (data.recordedOn) return "Allocation changes were not recorded.";
  if (verdict === "promote") return "The evidence pilot replaces dashboard polish in the same slot.";
  if (verdict === "retry") return "Revise the test. Dashboard polish keeps its slot.";
  if (verdict === "stop") return "The pilot was declined. Dashboard polish keeps its slot.";
  return "The founder can trade one slot of dashboard polish for an evidence pilot.";
}
