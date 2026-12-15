import { Icon } from "./icons";
import { portfolioChoice } from "./okrs";

function pathFor(props) {
  const { data, plan, promoted, verdict, capacity } = props;
  const { execution, strategy, decisions } = data;
  const { focus, strategy: direction, mission } = plan;
  const { result } = focus;
  const { promotion, experiments } = strategy;
  const snapshot = Boolean(data.recordedOn);
  const change = decisions.changes[0];
  const investment = promoted ? promotion.roadmapItem : focus.rows[0];
  const links = snapshot
    ? [["Decision history", "decisions", "history", "decision-history"]]
    : [["Look at the experiment", "strategy", "experiments", experiments[0].id],
       verdict ? ["See founder decision", "decisions", "history", promotion.decisionId]
         : ["Review the trade-off", "decisions", "judgment", "founder-pilot"]];
  return [
    {
      title: "Mission", icon: "target", cue: "Who do we serve?",
      headline: mission,
      detail: snapshot ? "The record begins with the original milestone agreement."
        : "A student needs to know what is finished and what still needs attention. A submitted outline can show progress while the final draft is still missing.",
      evidence: snapshot ? focus.goal : "Working mission derived from the college preparation example. Founder approval is unknown.",
      routes: [["See the student journey", "execution", "journey"]],
    },
    {
      title: "Strategy & OKRs", icon: "strategy", cue: "What has to change?",
      headline: direction,
      detail: focus.title + " · " + result.label + ".",
      evidence: result.value + " verified. " + data.overview.northStar.countingRule,
      routes: [["Open this objective", "strategy", "roadmap", focus.id]],
    },
    {
      title: "Portfolio & roadmap", icon: "map", cue: "What gets a slot?",
      headline: investment.increment,
      detail: portfolioChoice(props),
      evidence: strategy.capacity.committed + " of " + capacity + " slots committed. " +
        (snapshot ? "This is the original allocation." : promotion.evidence + " Its effect on student progress is unknown."),
      routes: [...links, ["Open roadmap item", "strategy", "roadmap", investment.id]],
    },
    {
      title: "Product & engineering", icon: "build", cue: "What will we build?",
      headline: investment.capability,
      detail: snapshot ? investment.detail : promoted
        ? "The pilot needs a spec and an AI evaluation contract. No pilot has been built or released."
        : "Show reviewers which proof is missing. A proposed check would block a completion claim until a draft and a review receipt are present.",
      evidence: "Agents draft the spec and build the change. Automated checks, independent review and founder acceptance each require separate evidence.",
      routes: [
        promoted ? ["See pilot scope", "execution", "build", "linked-build", investment.id]
          : ["Inspect the delivery gates", "execution", "build", "delivery-pipeline"],
        ["See agent roles", "execution", "agents", "agent-roster"],
      ],
    },
    {
      title: "AI & learning", icon: "reset", cue: "What changes next?",
      headline: change.question,
      detail: change.summary,
      evidence: execution.aiWork.id + " · " + execution.aiWork.status + ". " + execution.aiWork.correction,
      routes: [["Review AI work", "execution", "run", "inspect-ai-work"], ["Open the lesson", "decisions", "changes", "learning-records"],
        ["Revisit the roadmap", "strategy", "roadmap", change.target]],
    },
  ];
}

export default function Loop(props) {
  const steps = pathFor(props);
  function show(index) {
    const step = steps[index];
    const next = index === steps.length - 1 ? 1 : index + 1;
    props.openDrawer({
      title: step.title,
      source: props.plan.source,
      content: (
        <div className="path-detail" key={step.title}>
          <div aria-live="polite" aria-atomic="true">
            <p className="eyebrow">{step.cue}</p>
            <h3>{step.headline}</h3>
            <p>{step.detail}</p>
            <p className="path-evidence">{step.evidence}</p>
          </div>
          <div className="item-actions">
            {step.routes.map(([label,...route]) => (
              <button className="button secondary" key={label} onClick={() => props.go(...route)}>
                {label} <Icon name="diagonal" size={15}/>
              </button>
            ))}
          </div>
          <button className="button primary" onClick={() => show(next)}>
            {index === steps.length - 1 ? "Revisit strategy" : "Next · " + steps[next].title}
            <Icon name={next === 1 && index !== 0 ? "reset" : "arrow"} size={16}/>
          </button>
        </div>
      ),
    });
  }
  return (
    <section className="loop" aria-label="Operating loop">
      <div className="loop-intro">
        <h2>How work moves</h2>
        <div className="legend">
          <span><Icon name="ai" size={16}/> Agents draft and build</span>
          <span><Icon name="shield" size={16}/> Independent reviewer verifies</span>
          <span><Icon name="human" size={16}/> Founder approves</span>
        </div>
      </div>
      <ol>
        {steps.map(({title,icon},index) =>
          <li key={title}>
            <button className="step" aria-label={title} data-drawer-trigger onClick={() => show(index)}>
              <Icon name={icon} size={17}/>{title}<Icon name="arrow" className="step-arrow" size={16}/>
            </button>
          </li>)}
      </ol>
    </section>
  );
}
