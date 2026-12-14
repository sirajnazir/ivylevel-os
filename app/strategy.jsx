"use client";

import { reviewPilot, ChangeImpact, verdictLabels } from "./decision";
import { Fragment, useEffect, useState } from "react";

const roadmapColumns = [
  ["Horizon", "horizon"],
  ["Goal", "goal"],
  ["Capability", "capability"],
  ["Increment", "increment"],
  ["Build / Run / Outcome", "stage"],
];

function Roadmap({ items, target, go }) {
  const [expanded, setExpanded] = useState(() => new Set(target ? [target] : []));

  useEffect(() => {
    if (target) setExpanded((current) => new Set([...current, target]));
  }, [target]);

  function toggle(id) {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <section className="strategy-content" aria-labelledby="roadmap-heading">
      <div className="section-intro">
        <h2 id="roadmap-heading">Company roadmap</h2>
        <p>See how each increment supports company goals and what it delivers.</p>
      </div>
      <div className="surface strategy-roadmap">
        <table role="table">
          <thead role="rowgroup">
            <tr role="row">
              {roadmapColumns.map(([label, key]) => <th key={key} scope="col" role="columnheader">{label}</th>)}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {items.map((item) => {
              const isOpen = expanded.has(item.id);

              return (
                <Fragment key={item.id}>
                  <tr className="strategy-roadmap-row" role="row">
                    {roadmapColumns.map(([label, key]) => (
                      <td key={key} role="cell">
                        <span className="strategy-mobile-label" aria-hidden="true">{label}</span>
                        {key === "increment" ? (
                          <button
                            id={item.id}
                            className="strategy-row-toggle"
                            type="button"
                            aria-expanded={isOpen}
                            aria-controls={item.id + "-details"}
                            onClick={() => toggle(item.id)}
                          >
                            {item.increment}
                            <span className="strategy-toggle-icon" aria-hidden="true">{isOpen ? "−" : "+"}</span>
                          </button>
                        ) : (
                          <span className={key === "horizon" ? "tag strategy-horizon" : undefined}>{item[key]}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr className="strategy-roadmap-detail" id={item.id + "-details"} role="row" hidden={!isOpen}>
                    <td colSpan={roadmapColumns.length} role="cell">
                      <p>{item.detail}</p>
                      <div className="strategy-tags">
                        <strong>Supports</strong>
                        {item.supports.map((goal) => <span className="tag" key={goal}>{goal}</span>)}
                      </div>
                      {item.link && (
                        <button className="button quiet" type="button" onClick={() => go(...item.link.route)}>
                          {item.link.label}
                        </button>
                      )}
                    </td>
                  </tr>
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Experiments(props) {
  const { data, scenario, verdict, promoted, go } = props;
  const { experiments, promotion } = data.strategy;

  return (
    <section className="strategy-content" aria-labelledby="experiments-heading">
      <div className="section-intro">
        <h2 id="experiments-heading">Ideas &amp; experiments</h2>
        <p>{scenario ? "Review the evidence before committing delivery capacity." : "Experiment outcomes preserved in this snapshot."}</p>
      </div>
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
                    <div><dt>Observed result</dt><dd>4 of 5 synthetic cases included evidence. No comparison group is recorded.</dd></div>
                    <div><dt>Decision rule, deadline and cost</dt><dd>Not set yet. The founder can consider a pilot, but paid demand is unknown.</dd></div>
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

  const roadmap = scenario && promoted
    ? [...strategy.roadmap.slice(0, 1), strategy.promotion.roadmapItem, ...strategy.roadmap.slice(1)]
    : strategy.roadmap;

  return <Roadmap key={mode} items={roadmap} target={target} go={go} />;
}
