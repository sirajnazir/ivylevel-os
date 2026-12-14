import { FounderJourney } from "./founder";
import { Icon } from "./icons";

export function ChangeImpact({ promotion, capacity, committed }) {
  return (
    <dl className="strategy-facts">
      <div><dt>Added increment</dt><dd>{promotion.title} · {promotion.incrementId}</dd></div>
      <div><dt>Displaced work</dt><dd>{promotion.displacedTitle} · {promotion.displacedId}</dd></div>
      <div><dt>Delivery capacity</dt><dd>{committed} of {capacity} slots committed. The pilot takes the same slot as dashboard polish.</dd></div>
      <div><dt>Human judgment</dt><dd>{promotion.guardrail}</dd></div>
    </dl>
  );
}

export const verdictLabels = { promote: "Promoted", retry: "Revision requested", stop: "Stopped" };

export function decisionRecord(promotion, verdict) {
  const next = verdict === "retry";
  return {
    id: promotion.decisionId,
    experimentId: promotion.experimentId,
    title: verdict === "promote" ? promotion.title : next ? "Revise the evidence prompt" : "Stop the evidence prompt",
    recommendation: verdict === "promote" ? promotion.recommendation : next
      ? "Test the missing case again before committing a slot."
      : "Keep the existing workflow and close the pilot proposal.",
    owner: promotion.owner,
    evidence: promotion.evidence,
    tradeoff: promotion.alternative,
    displacedWork: verdict === "promote" ? promotion.displacedTitle : "None. Dashboard polish keeps its slot.",
    nextExecutor: verdict === "promote" ? promotion.nextExecutor : next ? "Research agent" : "No further work",
    incrementId: verdict === "promote" ? promotion.incrementId : null,
  };
}

export function reviewPilot({ data, capacity, decide, openDrawer, plan }) {
  const { promotion, capacity: load } = data.strategy;
  openDrawer({
    title: "Ask for proof at each milestone?",
    content: (
      <div className="strategy-drawer">
        <p className="eyebrow">Founder decision · {promotion.decisionId}</p>
        <p className="strategy-recommendation">{promotion.recommendation}</p>
        <p>{promotion.evidence} A reviewer still needs to check the missing case. Paid demand is unknown.</p>
        <div className="impact-summary">
          <span>Give up<strong>Dashboard polish</strong></span><Icon name="arrow"/>
          <span>Take on<strong>Evidence pilot</strong></span>
        </div>
        <p>{promotion.guardrail}</p>
        <p><strong>Key result · {plan.focus.result.value}</strong> verified. Starting a pilot leaves this count unchanged.</p>
        <details className="decision-details">
          <summary>Show the work and capacity</summary>
          <ChangeImpact promotion={promotion} capacity={capacity} committed={load.committed}/>
          <p>Source · {promotion.experimentId} · Dec 2, 2026 fixture. Budget, threshold and stop date are unknown.</p>
          <p>Next owner · {promotion.nextExecutor}</p>
        </details>
        <h3>Try a decision</h3>
        <p>Only this example changes. No work is sent or funded.</p>
        <div className="decision-options">
          <button className="button primary" onClick={() => decide("promote", ["strategy", "priorities", "scenario-work"])}>Promote experiment</button>
          <button className="button secondary" onClick={() => decide("retry", ["decisions", "history", promotion.decisionId])}>Revise test</button>
          <button className="button quiet" onClick={() => decide("stop", ["decisions", "history", promotion.decisionId])}>Stop test</button>
        </div>
      </div>
    ),
  });
}

export function DecisionFocus(props) {
  const { data, verdict, go } = props;
  const snapshot = data.recordedOn;
  const { promotion } = data.strategy;
  const decision = verdict && decisionRecord(promotion, verdict);
  const title = snapshot ? "Review the original plan" : decision ? decision.title : "Ask for proof at each milestone?";
  const detail = snapshot ? "This read-only example shows what was on record on " + snapshot + ". Current outcomes are unknown."
    : verdict === "promote" ? "The pilot takes the slot reserved for dashboard polish. A human still decides when a milestone is complete."
    : decision ? decision.recommendation : promotion.evidence + " A pilot would delay dashboard polish.";
  return (
    <section className="surface founder-call">
      <div className="call-label"><Icon name={snapshot ? "lock" : verdict ? "book" : "fork"} size={18}/>
        {snapshot ? "Recorded example" : verdict ? verdictLabels[verdict] : "Today · Your call"}
      </div>
      <h2>{title}</h2>
      <p>{detail}</p>
      <div className="founder-actions">
      {snapshot ? (
        <button className="button primary" onClick={() => go("decisions", "history", "decision-history")}>See decision history <Icon name="arrow" size={17}/></button>
      ) : verdict ? (
        <button className="button primary" onClick={() => go("decisions", "history", promotion.decisionId)}>See decision record <Icon name="arrow" size={17}/></button>
      ) : (
        <button className="button primary" data-drawer-trigger onClick={() => reviewPilot(props)}>Review decision <Icon name="arrow" size={17}/></button>
      )}
      {!snapshot && <button className="journey-link" data-drawer-trigger
        onClick={() => props.openDrawer({ title: "Founder journey", source: props.plan.source, content: <FounderJourney {...props}/> })}>
        Founder journey <Icon name="angle" size={15}/>
      </button>}
      </div>
    </section>
  );
}
