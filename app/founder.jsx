"use client";

import { useState } from "react";
import { Icon } from "./icons";

// Historical company scenario. The operating team has its own workspace at /startup.
const stages = ["Meet your team", "Explore ideas", "Shape the offer", "Test it",
  "Decide", "Build it", "Launch", "Run and grow"];

function currentStage(verdict) {
  return { promote: 5, retry: 3, stop: 1 }[verdict] ?? 4;
}

function stageEvidence({ data, plan, verdict }) {
  const test = data.strategy.experiments[0];
  const { promotion } = data.strategy;
  return [
    [plan.focus.title, "Choose the outcome and check who can help. The founder keeps authority over scope, spending and release.",
      ["See the company objective", "strategy", "roadmap", plan.focus.id]],
    ["A reviewer can mistake an outline for a finished draft.", "The student needs a clear next step. Compare the two ideas for closing the evidence gap.",
      ["Open the idea map", "strategy", "experiments", "idea-map"]],
    ["Make missing proof visible before a milestone closes.", "This is a product idea. Price, demand and willingness to pay are unknown.",
      ["See the product change", "strategy", "roadmap", "roadmap-customer-progress"]],
    [test.title, promotion.evidence + " This tested evidence collection only. A paid test needs a target, budget and end date.",
      ["Inspect the test", "strategy", "experiments", test.id]],
    [verdict === "promote" ? "The founder chose the pilot." : verdict === "retry" ? "The founder requested another test." :
      verdict === "stop" ? "The founder stopped the proposal." : "Is this worth a pilot?",
      "Paid demand is unknown. This choice only allocates a delivery slot in the example. It cannot approve a launch.",
      verdict ? ["See the decision", "decisions", "history", promotion.decisionId] : ["Open decision inbox", "decisions", "judgment", "founder-pilot"]],
    [verdict === "promote" ? "Draft the pilot spec and AI checks." : "No pilot has been approved for build.",
      "The builder needs an approved spec and evaluation criteria. An independent reviewer checks the live result.",
      verdict === "promote" ? ["Open the pilot", "execution", "build", "linked-build"] : ["See how delivery works", "execution", "build", "delivery-pipeline"]],
    ["Launch approval is unknown.", "Checks alone cannot release a change. The founder reviews the evidence and decides whether to launch.",
      ["Review the release gate", "execution", "build", "pipeline-5"]],
    ["Did it help students finish?", "Impact, repeat usage and referrals are unknown. Bring the evidence gap back to the next roadmap review.",
      ["See what changed", "decisions", "changes", "learning-records"]],
  ];
}

export function FounderJourney(props) {
  const current = currentStage(props.verdict);
  const [selected, setSelected] = useState(current);
  const [headline, detail, [label, ...destination]] = stageEvidence(props)[selected];
  const name = stages[selected];
  return (
    <div className="founder-journey">
      <p className="eyebrow">Current step · {current + 1} of {stages.length} · {stages[current]}</p>
      <ol>
        {stages.map((title, index) => (
          <li key={title}>
            <button aria-label={title} aria-pressed={index === selected} aria-current={index === current ? "step" : undefined}
              onClick={() => setSelected(index)}>
              <span>{index + 1}</span>{title}
            </button>
          </li>
        ))}
      </ol>
      <div className="stage-evidence" aria-live="polite">
        <span className="eyebrow">{name}</span>
        <h3>{headline}</h3>
        <p>{detail}</p>
        <button className="button primary" onClick={() => props.go(...destination)}>{label} <Icon name="arrow" size={16}/></button>
      </div>
      <p className="evidence-source">Startup OS v0.1 · Dec 13, 2026. Position follows the example decision. Earlier steps may still lack evidence.</p>
    </div>
  );
}

export function IdeaMap({ plan, data, go }) {
  return (
    <section id="idea-map" tabIndex={-1} className="surface idea-map" aria-label="Idea map">
      <div>
        <span className="eyebrow">Goal</span>
        <h3>{plan.focus.title}</h3>
        <button className="roadmap-link" onClick={() => go("strategy", "roadmap", plan.focus.id)}>
          {plan.focus.result.value} verified <Icon name="arrow" size={16}/>
        </button>
      </div>
      <div>
        <span className="eyebrow">Customer problem</span>
        <p>A reviewer sees an outline but has no proof of a completed draft. How can the student see what is missing?</p>
      </div>
      <div>
        <span className="eyebrow">Ideas to test</span>
        {data.strategy.experiments.map(item => (
          <button className="roadmap-link" key={item.id} onClick={() => go("strategy", "experiments", item.id)}>
            {item.title}<Icon name="down" size={15}/>
          </button>
        ))}
      </div>
    </section>
  );
}

export function BusinessResults({ data, plan, go }) {
  return (
    <>
      <p className="eyebrow">Student progress</p>
      <h3 className="result-title">{plan.focus.result.value} milestones verified</h3>
      <p>{data.strategy.promotion.evidence} This shows whether reviewers collected proof. It cannot tell us if customers would pay.</p>
      <dl className="detail-list result-facts">
        {["Revenue", "Spend and budget left", "Time left in the test", "Paid demand", "Repeat use or referrals"].map(label =>
          <div key={label}><dt>{label}</dt><dd>Unknown</dd></div>)}
      </dl>
      <p>Set the success rule, sample, spending limit and stop date before testing demand.</p>
      <button className="button primary" onClick={() => go("strategy", "experiments", "idea-map")}>Inspect the tests <Icon name="arrow" size={16}/></button>
      <p className="evidence-source">{plan.source} · No payment, budget or retention records connected.</p>
    </>
  );
}
