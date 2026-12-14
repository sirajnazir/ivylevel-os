import { DecisionFocus } from "./decision";
import { Icon } from "./icons";
import { AIWork, inspectContract, Status } from "./operations";
import Summit from "./summit";

function NorthStar({ data, openDrawer, go }) {
  const { original, achieved, countingRule, milestones } = data.overview.northStar;
  const progress = Math.round(100 * achieved / original);

  function showMilestones() {
    openDrawer({
      title: "Milestone breakdown",
      content: (
        <>
          <p className="eyebrow">{achieved} of {original} · {progress}% complete</p>
          <p>{countingRule}</p>
          <dl className="detail-list milestones">
            {milestones.map(({ label, completed, total }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{completed} of {total}</dd>
                <progress aria-label={label} value={completed} max={total}/>
              </div>
            ))}
          </dl>
          <p className="muted">Source · {data.recordedOn ? "Snapshot fixture" : "Illustrative milestones"} · Dec 2, 2026</p>
          <button className="button secondary" onClick={() => go("strategy", "roadmap", "roadmap-customer-progress")}>
            Open customer progress on the roadmap <Icon name="arrow" size={16}/>
          </button>
        </>
      ),
    });
  }

  return (
    <section aria-labelledby="north-star-title" className="north-star">
      <Summit/>
      <h2 id="north-star-title"><Icon name="star" size={19}/> Customer North Star</h2>
      <div className="north-star-value">
        <strong>{progress}%</strong>
        <p>{achieved} of {original} original agreed milestones</p>
      </div>
      <div className="milestone-bar" role="meter" aria-label="Milestone completion" aria-valuemin={0} aria-valuenow={achieved} aria-valuemax={original}>
        {Array.from({length: original}, (_, i) => <span key={i} className={i < achieved ? "lit" : undefined}/>)}
      </div>
      <button className="north-star-button" data-drawer-trigger onClick={showMilestones}>
        See milestone breakdown <Icon name="arrow" size={17}/>
      </button>
    </section>
  );
}

function Metrics({ data, promoted, capacity, openDrawer, go }) {
  const { metrics } = data.overview;
  const { roadmap, promotion } = data.strategy;
  const items = promoted ? [...roadmap, promotion.roadmapItem] : roadmap;
  const activeGoals = new Set(items.filter(({ horizon }) => horizon === "Now").map(({ goal }) => goal));
  const capabilities = new Set(items.map(({ capability }) => capability));
  const stages = ["Build", "Run", "Outcome"].map(stage =>
    [stage, items.filter(item => item.stage.startsWith(stage)).length]);
  const committed = data.strategy.capacity.committed;
  const cards = [
    {
      key: "business", title: "Business", value: activeGoals.size, unit: "active goal",
      summary: [...activeGoals].join(", "),
      more: capabilities.size + " capabilities across the roadmap.",
    },
    {
      key: "product", title: "Product & service", value: items.length, unit: "roadmap items",
      summary: stages.map(([label, count]) => label + " " + count).join("  ·  "),
      more: items.map(item => item.increment).join(" · "),
    },
    {
      key: "delivery", title: "Execution", value: metrics.delivery.value + Number(promoted), unit: "delivery items",
      summary: committed + " of " + capacity + " slots committed" + (committed > capacity ? " · Over capacity" : ""),
      more: promoted ? "The pilot takes the dashboard polish slot. Work items and available slots are counted separately." : metrics.delivery.summary,
    },
  ];
  return (
    <section aria-label="Supporting metrics" className="macro-row">
      {cards.map(({ key, title, value, unit, summary, more }) => {
        const metric = metrics[key];
        return (
          <article className={"surface macro-card " + key} data-macro-card key={key}>
            <h2><span className="icon-well"><Icon name={key === "delivery" ? "execution" : key} size={19}/></span>{title}</h2>
            <p className="macro-value"><strong>{value}</strong> {unit}</p>
            <p className="macro-summary">
              {key === "delivery" && <span aria-hidden="true" className="slot-meter">
                {Array.from({length:capacity}, (_,i) => <span key={i} className={i < committed ? "lit" : undefined}/>)}
              </span>}
              {summary}
            </p>
            <button className="metric-link" data-drawer-trigger aria-label={"View " + title.toLowerCase() + " details"}
              onClick={() => openDrawer({
                title: title + " details",
                content: (
                  <>
                    <p className="eyebrow">{value} {unit}</p>
                    <p>{metric.detail}</p>
                    <p>{more}</p>
                    <button className="button secondary" onClick={() => go(...metric.destination)}>
                      {metric.action} <Icon name="arrow" size={16}/>
                    </button>
                    {key === "delivery" && <button className="button quiet" onClick={() => go("strategy", "priorities", "delivery-capacity")}>See capacity</button>}
                  </>
                ),
              })}><Icon name="diagonal" size={18}/></button>
          </article>
        );
      })}
    </section>
  );
}

function Attention({ data, openDrawer, go }) {
  const { receipt } = data.overview;
  return (
    <section aria-labelledby="attention-title" className="surface attention-strip" data-attention-strip>
      <div className="attention-title">
        <Icon name="shield" size={23}/>
        <div>
          <h2 id="attention-title">AI quality checks</h2>
          <button className="receipt-link" data-drawer-trigger
            onClick={() => openDrawer({
              title: "Receipt unresolved",
              content: (
                <>
                  <p className="eyebrow">{receipt.id}</p>
                  <p><strong>{receipt.summary}</strong></p>
                  <p>{receipt.detail}</p>
                  {!data.recordedOn && <AIWork work={data.execution.aiWork}/>}
                  <button className="button primary" onClick={() => go("execution", "run", "inspect-ai-work")}>Open Run evidence <Icon name="arrow" size={16}/></button>
                </>
              ),
            })}>{receipt.unresolved} receipt unresolved <Icon name="angle" size={15}/></button>
        </div>
      </div>
      <div aria-label="Operating contracts" className="attention-contracts">
        {data.execution.contracts.map(contract => (
          <button className="attention-contract" data-drawer-trigger key={contract.id}
            onClick={() => inspectContract(openDrawer, contract, go)}>
            <span>{contract.name}</span><Status value={contract.status}/>
          </button>
        ))}
      </div>
    </section>
  );
}

function Loop({ data, go, verdict }) {
  const stages = [
    ["Discover", "ai", "strategy", "roadmap", "roadmap-customer-progress"],
    ["Test", "ai", "strategy", "experiments", data.strategy.experiments[0].id],
    ["Decide", "human", "decisions", verdict ? "history" : "judgment", verdict ? data.strategy.promotion.decisionId : data.recordedOn ? "decision-ready" : "founder-pilot"],
    ["Spec", "human", "execution", "build", "pipeline-1"],
    ["Build", "ai", "execution", "build", "pipeline-2"],
    ["Verify", "shield", "execution", "build", "pipeline-4"],
    ["Release", "human", "execution", "build", "pipeline-5"],
    ["Learn", "ai", "decisions", "changes", "learning-records"],
  ];
  return (
    <section className="loop" aria-label="Operating loop">
      <div className="loop-intro">
        <h2>How work moves</h2>
        <div className="legend">
          <span><Icon name="ai" size={16}/> AI agent</span>
          <span><Icon name="human" size={16}/> Founder</span>
          <span><Icon name="shield" size={16}/> Independent reviewer</span>
        </div>
      </div>
      <ol>
        {stages.map(([label, owner, ...target]) =>
          <li key={label}>
            <button className={"step " + owner} onClick={() => go(...target)}>
              <Icon name={owner} size={17}/>{label}
            </button>
          </li>)}
      </ol>
    </section>
  );
}

function Trail({ data, go, promoted }) {
  const { lifecycle } = data.overview;
  const { promotion } = data.strategy;
  const links = promoted ? [
    ["Inspect test results", promotion.experimentId, ["strategy", "experiments", promotion.experimentId]],
    ["See the decision", promotion.decisionId, ["decisions", "history", promotion.decisionId]],
    ["Check displaced work", promotion.displacedId, ["strategy", "priorities", "scenario-work"]],
    ["Follow the pilot", promotion.incrementId, ["execution", "build", "linked-build"]],
  ] : lifecycle.steps.map(({detail, destination}, index) =>
    [["Explore company roadmap", "Follow the build", "Inspect the case", "Open decisions"][index], detail, destination]);
  return (
    <section aria-labelledby="lifecycle-title" className="surface lifecycle" data-lifecycle-trail>
      <div className="section-intro">
        <h2 id="lifecycle-title">{promoted ? "Scenario increment promoted" : lifecycle.subject}</h2>
        <p>{promoted ? "The pilot is planned. Its effect on student progress is unknown." : "Trace one milestone from the original goal to the evidence behind a decision."}</p>
      </div>
      <ol className="lifecycle-steps">
        {links.map(([title, detail, destination], index) => (
          <li key={title}>
            <button className="button secondary" aria-label={title} aria-describedby={"trail-detail-" + index} onClick={() => go(...destination)}>
              <strong>{title}</strong>
              <span id={"trail-detail-" + index}>{detail}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function Overview(props) {
  return (
    <>
      <div className="overview-summary">
        <NorthStar {...props}/>
        <DecisionFocus {...props}/>
        <Metrics {...props}/>
        <Attention {...props}/>
        <Loop {...props}/>
      </div>
      <Trail {...props}/>
    </>
  );
}
