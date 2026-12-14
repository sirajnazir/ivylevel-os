"use client";

import { Fragment, useState } from "react";
import { reviewPilot, ChangeImpact, verdictLabels } from "./decision";
import { IdeaMap } from "./founder";
import { Icon } from "./icons";
import { portfolioChoice, RoadmapLink, showResult } from "./okrs";

function ObjectiveResult({ objective, props }) {
  const { result } = objective;
  return (
    <button className="kr-summary" data-drawer-trigger data-result={objective.number}
      onClick={() => showResult(props, objective)} aria-label={"Inspect result for " + objective.short}>
      <span>
        <span className="kr-kicker">{result.scope}</span>
        <strong>{result.label}</strong>
      </span>
      <span className="kr-readout">
        <strong>{result.value}</strong>
        {result.percent != null && <span className="kr-meter"><span style={{width: result.percent + "%"}}/></span>}
        <span>{result.note}</span>
      </span>
      <Icon name="angle" size={17}/>
    </button>
  );
}

function ItemDetails({ item, objective, props }) {
  const { plan, data, go, promoted } = props;
  const related = plan.objectives.filter(obj => obj.id !== objective.id && item.supports.includes(obj.goal));
  const pilot = promoted && item.id === data.strategy.promotion?.roadmapItem.id;
  const routes = [];
  if (item.link) routes.push([item.link.label, ...item.link.route]);
  if (pilot) routes.push(["Follow the pilot", "execution", "build", "linked-build"]);
  if (item.id === "roadmap-customer-progress" && !data.recordedOn) {
    routes.push(["See the experiment", "strategy", "experiments", data.strategy.promotion.experimentId]);
  }
  return (
    <div className="item-details">
      <p>{item.detail}</p>
      {routes.length > 0 && <div className="item-actions">
        {routes.map(([label, workspace, tab, id]) => (
          <button className="button secondary" key={label} onClick={() => go(workspace, tab, id, item.id)}>
            {label} <Icon name="arrow" size={16}/>
          </button>
        ))}
      </div>}
      {related.length > 0 && <div className="related-objectives">
        Also supports
        {related.map(obj => <button key={obj.id} onClick={() => go("strategy", "roadmap", obj.id)}>
          {obj.short} <Icon name="diagonal" size={14}/>
        </button>)}
      </div>}
    </div>
  );
}

function Roadmap(props) {
  const { plan, target } = props;
  const picked = plan.parentOf(target) || plan.objectives.find(obj => obj.id === target);
  const [expanded, setExpanded] = useState(() => new Set([picked?.id || plan.focus.id]));
  const [detail, setDetail] = useState(target);
  const allOpen = expanded.size === plan.objectives.length;
  function toggle(id) {
    setExpanded(previous => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  return (
    <section className="strategy-content" aria-labelledby="roadmap-heading">
      <section className="portfolio surface" aria-label="Mission and investment choice">
        <div>
          <span className="eyebrow">{props.data.recordedOn ? "Recorded strategy" : "Working mission"}</span>
          <h3>{plan.mission}</h3>
          <p>{plan.strategy}</p>
        </div>
        <div>
          <span className="eyebrow">Portfolio · {props.data.strategy.capacity.committed} of {props.capacity} slots committed</span>
          <p>{portfolioChoice(props)}</p>
          <button className="roadmap-link" onClick={() => props.go("strategy", "priorities", "delivery-capacity")}>
            Inspect capacity <Icon name="arrow" size={16}/>
          </button>
        </div>
      </section>
      <div className="roadmap-heading">
        <div>
          <h2 id="roadmap-heading">Objectives &amp; key results</h2>
          <p>{plan.items.length} roadmap items · {plan.capabilityCount} capabilities</p>
        </div>
        <button className="button quiet" onClick={() => setExpanded(allOpen ? new Set() : new Set(plan.objectives.map(obj => obj.id)))}>
          {allOpen ? "Collapse all" : "Expand all"}
        </button>
      </div>
      <div className="surface strategy-roadmap">
        <table aria-label="Company roadmap by objective and key result" role="table">
          <thead className="sr-only" role="rowgroup">
            <tr role="row">
              {["Roadmap item", "Horizon", "Work stage"].map(title => <th role="columnheader" scope="col" key={title}>{title}</th>)}
            </tr>
          </thead>
          {plan.objectives.map(objective => {
            const open = expanded.has(objective.id);
            const bodyId = objective.id + "-work";
            return (
              <Fragment key={objective.id}>
                <tbody role="rowgroup" className="objective-header">
                  <tr role="row">
                    <th colSpan={3} role="rowheader">
                      <button className="objective-toggle" id={objective.id} aria-expanded={open} aria-controls={bodyId}
                        onClick={() => toggle(objective.id)}>
                        <span className="objective-number">O{objective.number}</span>
                        <span className="objective-name">{objective.title}</span>
                        <span className="objective-count">{objective.rows.length} {objective.rows.length === 1 ? "item" : "items"}</span>
                        <span className={"horizon " + objective.horizon.toLowerCase()}>{objective.horizon}</span>
                        <Icon name={open ? "down" : "angle"} size={18}/>
                      </button>
                    </th>
                  </tr>
                </tbody>
                <tbody id={bodyId} role="rowgroup" aria-labelledby={objective.id} hidden={!open} className="objective-body">
                  <tr role="row">
                    <td colSpan={3} role="cell">
                      <ObjectiveResult objective={objective} props={props}/>
                    </td>
                  </tr>
                  {objective.products.map(([product, rows]) => (
                    <Fragment key={product}>
                      <tr role="row" className="capability-row">
                        <th colSpan={3} role="rowheader">
                          <div><Icon name="product" size={17}/><span>Product &amp; service</span><strong>{product}</strong></div>
                        </th>
                      </tr>
                      {rows.map(item => {
                        const isOpen = detail === item.id;
                        const [stage, description] = item.stage.split(" · ");
                        return (
                          <Fragment key={item.id}>
                            <tr role="row" className="work-row">
                              <td role="cell">
                                <button id={item.id} className="work-toggle" aria-expanded={isOpen}
                                  aria-controls={item.id + "-details"} onClick={() => setDetail(isOpen ? null : item.id)}>
                                  <Icon name={isOpen ? "down" : "angle"} size={16}/>
                                  <span>{item.increment}</span>
                                </button>
                              </td>
                              <td role="cell"><span className={"horizon " + item.horizon.toLowerCase()}>{item.horizon}</span></td>
                              <td role="cell"><strong>{stage}</strong>{description && <span> · {description}</span>}</td>
                            </tr>
                            <tr id={item.id + "-details"} role="row" hidden={!isOpen} className="work-detail">
                              <td role="cell" colSpan={3}>
                                <ItemDetails item={item} objective={objective} props={props}/>
                              </td>
                            </tr>
                          </Fragment>
                        );
                      })}
                    </Fragment>
                  ))}
                </tbody>
              </Fragment>
            );
          })}
        </table>
      </div>
      <p className="evidence-source">{plan.source} · Each item counts once under its primary objective.</p>
    </section>
  );
}

function Experiments(props) {
  const { data, scenario, verdict, promoted, go } = props;
  const { experiments, promotion } = data.strategy;

  return (
    <section className="strategy-content" aria-labelledby="experiments-heading">
      <div className="section-intro">
        {scenario && <RoadmapLink plan={props.plan} go={go} itemId="roadmap-customer-progress"/>}
        <h2 id="experiments-heading">Ideas &amp; experiments</h2>
        <p>{scenario ? "Start with the goal. Follow the problem to the tests below." : "Experiment outcomes preserved in this snapshot."}</p>
      </div>
      {scenario && <IdeaMap {...props}/>}
      {scenario && <h3>Tests and decisions</h3>}
      <div className="strategy-experiments">
        {experiments.map((experiment) => {
          const canPromote = scenario && experiment.id === promotion.experimentId;
          const status = canPromote && verdict ? verdictLabels[verdict] : experiment.status;

          return (
            <article className="surface strategy-experiment" key={experiment.id} id={experiment.id} tabIndex={-1}>
              <header className="strategy-card-meta">
                <span className="strategy-record-id">{experiment.id}</span>
                <span className="tag">{status}</span>
              </header>
              <h3>{experiment.title}</h3>
              <p>{experiment.evidence}</p>
              {canPromote && !verdict && (
                <button className="button primary" type="button" data-drawer-trigger onClick={() => reviewPilot(props)}>
                  Prepare promotion decision
                </button>
              )}
              {canPromote && (
                <details className="decision-details">
                  <summary>What did the test measure?</summary>
                  <dl className="strategy-facts">
                    <div><dt>Problem</dt><dd>Reviewers can miss the proof needed to close a milestone.</dd></div>
                    <div><dt>Hypothesis</dt><dd>Asking for evidence at handoff will reveal gaps sooner.</dd></div>
                    <div><dt>Observed result</dt><dd>{promotion.evidence} No comparison group is recorded.</dd></div>
                    <div><dt>Decision rule, deadline and cost</dt><dd>Unknown. The founder can consider a pilot. Paid demand is unknown.</dd></div>
                  </dl>
                </details>
              )}
              {canPromote && verdict && !promoted && (
                <button className="button secondary" onClick={() => go("decisions", "history", promotion.decisionId)}>See decision record</button>
              )}
              {canPromote && promoted && (
                <div className="strategy-action-group">
                  <button className="button secondary" type="button" onClick={() => go("strategy", "priorities", "scenario-work")}>
                    See linked increment
                  </button>
                  <button className="button quiet" type="button" onClick={() => go("decisions", "history", promotion.decisionId)}>
                    See promotion decision
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

function PriorityRows({ priorities }) {
  return (
    <div className="surface strategy-priorities">
      <h3>Original priorities</h3>
      <ol className="strategy-priority-list">
        {priorities.map((priority) => {
          const { impact, confidence, effort } = priority.inputs;
          const score = (impact * confidence / effort).toFixed(1);

          return (
            <li key={priority.id} data-seed-priority={priority.id}>
              <details>
                <summary aria-label={"Score inputs for " + priority.title}>
                  <span className="strategy-priority-title">
                    <strong>{priority.title}</strong>
                    <span className="strategy-record-id">{priority.id}</span>
                  </span>
                  <span className="strategy-priority-score"><span className="muted">Score</span> {score}</span>
                  <span className="strategy-disclosure-icon" aria-hidden="true" />
                </summary>
                <dl className="strategy-score-inputs">
                  <div><dt>Impact</dt><dd>{impact} / 5</dd></div>
                  <div><dt>Confidence</dt><dd>{Math.round(confidence * 100)}%</dd></div>
                  <div><dt>Effort</dt><dd>{effort} {effort === 1 ? "slot" : "slots"}</dd></div>
                </dl>
                <p className="strategy-priority-rationale">{priority.reason}</p>
              </details>
            </li>
          );
        })}
      </ol>
      <p className="strategy-score-note muted">Score is impact multiplied by confidence, divided by effort.</p>
    </div>
  );
}

function Capacity({ load, available, scenario, setCapacity }) {
  const usedPercent = Math.min(load.committed / available, 1) * 100;
  const remaining = available - load.committed;
  let availability = "Fully allocated";

  if (remaining > 0) availability = remaining + (remaining === 1 ? " slot available" : " slots available");
  if (remaining < 0) availability = Math.abs(remaining) + (remaining === -1 ? " slot over capacity" : " slots over capacity");

  return (
    <div className="surface strategy-capacity">
      <h3 id="delivery-capacity" tabIndex={-1}>Delivery capacity</h3>
      <div className="strategy-capacity-total">
        <strong>{load.committed} / {available}</strong>
        <span className="muted">slots committed</span>
      </div>
      <div
        className="strategy-capacity-track"
        role="meter"
        aria-label="Delivery capacity used"
        aria-valuemin={0}
        aria-valuemax={available}
        aria-valuenow={Math.min(load.committed, available)}
        aria-valuetext={load.committed + " of " + available + " available slots committed"}
      >
        <span style={{ width: usedPercent + "%" }} />
      </div>
      <p className="strategy-capacity-status" aria-live="polite">{availability}</p>
      {scenario && (
        <div className="strategy-capacity-stepper">
          <span>Available slots</span>
          <div>
            <button
              className="button secondary"
              type="button"
              aria-label="Decrease available capacity"
              disabled={available <= load.minimum}
              onClick={() => setCapacity(available - 1)}
            >−</button>
            <output>{available}</output>
            <button
              className="button secondary"
              type="button"
              aria-label="Increase available capacity"
              disabled={available >= load.maximum}
              onClick={() => setCapacity(available + 1)}
            >+</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Priorities({ strategy, scenario, promoted, capacity, setCapacity, openDrawer, go }) {
  const { gates, priorities, promotion, capacity: load } = strategy;
  const available = scenario ? capacity : load.available;

  function inspectImpact() {
    openDrawer({
      title: "Change impact brief",
      content: (
        <div className="strategy-drawer">
          <p>{promoted ? "This exchange is applied in the scenario." : "Review the effects of the proposed exchange."}</p>
          <ChangeImpact promotion={promotion} capacity={available} committed={load.committed} />
        </div>
      ),
    });
  }

  return (
    <section className="strategy-content" aria-labelledby="priorities-heading">
      <div className="section-intro">
        <h2 id="priorities-heading">Priorities &amp; capacity</h2>
        <p>Apply the hard gates before ranking eligible work and assigning delivery slots.</p>
      </div>
      <div className="surface strategy-gates">
        <h3>Hard gates</h3>
        <ul>
          {gates.map((gate) => <li key={gate.title}><strong>{gate.title}</strong><span>{gate.rule}</span></li>)}
        </ul>
      </div>
      <div className="strategy-priority-layout">
        <PriorityRows priorities={priorities} />
        <Capacity load={load} available={available} scenario={scenario} setCapacity={setCapacity} />
      </div>
      {scenario && (
        <div className="surface strategy-extension" data-scenario-extension>
          <h3>Scenario extension — not scored</h3>
          {promoted ? (
            <article className="strategy-increment" id="scenario-work" tabIndex={-1}>
              <span className="strategy-record-id">{promotion.incrementId}</span>
              <h4>{promotion.title}</h4>
              <p>Displaces {promotion.displacedTitle.toLowerCase()} <strong>{promotion.displacedId}</strong> for one slot.</p>
              <button className="button secondary" type="button" onClick={() => go("strategy", "roadmap", promotion.roadmapItem.id)}>
                Open on roadmap <Icon name="arrow" size={16}/>
              </button>
              <button className="button quiet" type="button" onClick={() => go("decisions", "history", promotion.decisionId)}>
                See promotion decision
              </button>
              <button className="button secondary" onClick={() => go("execution", "build", "linked-build")}>Follow the pilot</button>
            </article>
          ) : <p className="muted">Promoted increments appear here.</p>}
          <button className="button secondary" type="button" data-drawer-trigger onClick={inspectImpact}>
            Inspect change impact
          </button>
        </div>
      )}
    </section>
  );
}

export default function Strategy(props) {
  const { data, tab, mode, promoted, capacity, setCapacity, openDrawer, go, target } = props;
  const { strategy } = data;
  const scenario = mode === "illustrative_scenario";

  if (tab === "experiments") {
    return <Experiments {...props} scenario={scenario} />;
  }

  if (tab === "priorities") {
    return (
      <Priorities
        strategy={strategy}
        scenario={scenario}
        promoted={promoted}
        capacity={capacity}
        setCapacity={setCapacity}
        openDrawer={openDrawer}
        go={go}
      />
    );
  }

  // Remount on a new destination, including links between objectives in this view.
  return <Roadmap key={target || "roadmap"} {...props}/>;
}
