import { BusinessResults } from "./founder";
import { AgentSummary } from "./agents";
import Loop from "./loop";
import { DecisionFocus } from "./decision";
import { Icon } from "./icons";
import { AIWork, inspectContract, Status } from "./operations";
import { showResult } from "./okrs";
import Summit from "./summit";

function NorthStar(props) {
  const { data, plan } = props;
  const { original, achieved } = data.overview.northStar;
  const { result } = plan.focus;
  return (
    <section aria-labelledby="north-star-title" className="north-star">
      <Summit/>
      <div className="result-kicker">
        <h2 id="north-star-title"><Icon name="star" size={18}/> Customer North Star</h2>
        <span>{data.recordedOn ? "Recorded result" : "Key result"}</span>
      </div>
      <div className="north-star-value">
        <strong>{result.percent == null ? "—" : result.percent + "%"}</strong>
        <p>{result.value} agreed milestones verified</p>
      </div>
      {result.percent != null && (
        <div className="milestone-bar" role="meter" aria-label="Milestone completion" aria-valuemin={0} aria-valuenow={achieved} aria-valuemax={original}>
          {Array.from({length: original}, (_, i) => <span key={i} className={i < achieved ? "lit" : undefined}/>)}
        </div>
      )}
      <div className="result-footer">
        <button className="north-star-button" data-drawer-trigger onClick={() => showResult(props, plan.focus)}>
          See milestone breakdown <Icon name="arrow" size={17}/>
        </button>
        {!data.recordedOn && <button className="results-link" data-drawer-trigger
          onClick={() => props.openDrawer({ title: "Business results", source: plan.source, content: <BusinessResults {...props}/> })}>
          Results <Icon name="arrow" size={16}/>
        </button>}
        <span>{result.note}</span>
      </div>
    </section>
  );
}

function SummaryLinks({ items, go }) {
  return (
    <ul className="summary-links">
      {items.map(({ id, label, caption }) => (
        <li key={id}>
          <button onClick={() => go("strategy", "roadmap", id)}>
            <span><strong>{label}</strong><small>{caption}</small></span>
            <Icon name="angle" size={17}/>
          </button>
        </li>
      ))}
    </ul>
  );
}

function Metrics({ data, plan, promoted, capacity, openDrawer, go }) {
  const { metrics } = data.overview;
  const { focus, items, active, objectives, capabilityCount } = plan;
  const { promotion } = data.strategy;
  const now = promoted ? promotion.roadmapItem : focus.rows.find(row => row.id === "roadmap-customer-progress");
  const committed = data.strategy.capacity.committed;
  const deliveryCount = metrics.delivery.value + Number(promoted);
  const cards = [
    {
      key: "business", title: "Business", value: now.increment,
      summary: "Now on the roadmap", heading: "Company objectives",
      content: (
        <>
          <p>{active.length} active · {objectives.length - active.length} planned. An objective is active when it has work in “Now”.</p>
          <SummaryLinks go={go} items={objectives.map(obj => ({
            id: obj.id, label: obj.title, caption: obj.horizon + " · " + obj.rows.length + (obj.rows.length === 1 ? " roadmap item" : " roadmap items"),
          }))}/>
        </>
      ),
    },
    {
      key: "product", title: "Product & service", value: now.capability,
      summary: focus.rows.length + (focus.rows.length === 1 ? " linked change" : " linked changes"), heading: "Product roadmap",
      content: (
        <>
          <p className="eyebrow">{focus.title}</p>
          <SummaryLinks go={go} items={focus.rows.map(row => ({
            id: row.id, label: row.increment, caption: row.horizon + " · " + row.stage,
          }))}/>
          <p className="muted">Across all objectives · {items.length} roadmap items in {capabilityCount} capabilities.</p>
        </>
      ),
    },
    {
      key: "delivery", title: "Execution",
      value: promoted ? "Draft the pilot spec" : data.execution.title,
      summary: committed + " of " + capacity + " slots committed" + (committed > capacity ? " · Over capacity" : ""),
      heading: "Execution details",
      content: (
        <>
          <p className="eyebrow">{deliveryCount} delivery items across the company</p>
          <p>{promoted ? "The pilot takes the slot for dashboard polish. Its effect on verified milestones is still unknown." : data.execution.summary}</p>
          <button className="button secondary" onClick={() => promoted
            ? go("execution", "build", "linked-build", now.id)
            : go("execution", "run", "case-path", now.id)}>
            {promoted ? "See planned pilot" : "Review milestone evidence"} <Icon name="arrow" size={16}/>
          </button>
          <button className="button quiet" onClick={() => go("strategy", "priorities", "delivery-capacity")}>See capacity</button>
        </>
      ),
    },
  ];

  return (
    <section aria-label="From the roadmap to execution" className="surface macro-row">
      {cards.map(({ key, title, value, summary, heading, content }) => (
        <article className={"macro-card " + key} data-macro-card key={key}>
          <h2><span className="icon-well"><Icon name={key === "delivery" ? "execution" : key === "business" ? "map" : key} size={18}/></span>{title}</h2>
          <p className="macro-value">{value}</p>
          <p className="macro-summary">{summary}</p>
          <button className="metric-link" data-drawer-trigger aria-label={"View " + title.toLowerCase() + " details"}
            onClick={() => openDrawer({ title: heading, content: <>{content}<p className="evidence-source">{plan.source}</p></> })}>
            <Icon name="diagonal" size={17}/>
          </button>
        </article>
      ))}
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
      <AgentSummary {...props}/>
    </>
  );
}
