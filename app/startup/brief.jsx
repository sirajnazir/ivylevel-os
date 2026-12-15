import { useState } from "react";
import { Icon } from "../icons";
import { example } from "./coordinator.js";
import { last, testPlan, thisTest } from "./workers.js";
import { dollars, percent } from "./rules.js";

export function Field({label,name,value,number,min,max,optional=false,placeholder,wide}) {
  return (
    <label className={wide ? "wide" : ""}>
      <span>{label}</span>
      <input name={name} type={number ? "number" : "text"} min={min} max={max}
        required={!optional} defaultValue={value} maxLength={number ? undefined : 180}
        placeholder={placeholder} autoComplete="off"/>
    </label>
  );
}

export function BriefForm({team, fresh, finish}) {
  const [error,setError] = useState("");
  const profile = fresh ? { hours:5, price:95, budget:0, maxCost:25 } : team.state.profile;
  const numbers = ["hours","price","budget","maxCost"];
  function submit(e) {
    e.preventDefault();
    try {
      const values = Object.fromEntries(new FormData(e.currentTarget));
      for (const field of numbers) values[field]=Number(values[field]);
      team.changeBusiness(values);
      finish();
    } catch (err) { setError(err.message); }
  }
  return (
    <form className="so-form" onSubmit={submit}>
      <p className="wide">Give your Chief of Staff one goal. Use a business name and general observations. Leave personal details out.</p>
      <Field label="Business or project" name="business" value={profile.business} placeholder="My new venture" wide/>
      <Field label="What outcome do you want?" name="goal" value={profile.goal} placeholder="Earn repeat business from local shops" wide/>
      <Field label="Who would pay?" name="audience" value={profile.audience} placeholder="Independent retailers" wide/>
      <Field label="What problem have you noticed?" name="problem" value={profile.problem} placeholder="Summarize one pain point" wide/>
      <Field label="Offer idea (optional)" name="offer" value={profile.offer} optional placeholder="Leave blank for a starter session" wide/>
      <details className="wide so-notes" open={profile.notes ? true : undefined}>
        <summary>Research notes (optional)</summary>
        <label className="so-input">One anonymous observation per line
          <textarea name="notes" defaultValue={profile.notes || ""} maxLength={4000} placeholder="Paste short, anonymous summaries. Leave out names, links and contact details."/>
        </label>
        <p className="so-hint">Up to 20 notes. The Researcher looks for repeated phrases and shows the original lines.</p>
      </details>
      <Field label="Hours per week" name="hours" value={profile.hours} number min={1} max={168}/>
      <Field label="Test price ($)" name="price" value={profile.price} number min={1} max={100000}/>
      <Field label="Test budget ($)" name="budget" value={profile.budget} number min={0} max={100000}/>
      <Field label="Max cost per buyer ($)" name="maxCost" value={profile.maxCost} number min={1} max={100000}/>
      <p className="so-hint wide">Whole dollars. Cost per buyer must be at most the price. These are planning limits. No money moves.</p>
      {!!team.state.log.length && <label className="so-check wide"><input type="checkbox" required/>Replace the current run and its history with this brief.</label>}
      {error && <p className="so-error wide" role="alert">{error}</p>}
      <button className="so-main wide">Save brief <Icon name="arrow" size={16}/></button>
    </form>
  );
}

export function ReportForm({team, act}) {
  const {state} = team;
  const plan = last(state,"approveTest").output.plan;
  const prior = last(state,"report");
  const values = prior?.round === state.round ? prior.output.report : {};
  const [error,setError] = useState("");
  const [fields,setFields] = useState(values);
  const field = (label,name) => <label><span>{label}</span><input type="number" min={name==="visits"?1:0} max={100000}
    value={fields[name] ?? ""} onChange={e=>setFields({...fields,[name]:e.target.value})} name={name} required/></label>;
  function submit(event) {
    event.preventDefault();
    const numbers = Object.fromEntries(new FormData(event.currentTarget));
    const payload = { closed:fields.closed === true };
    for (const name of ["visits","payments","refunds","spent"]) payload[name]=Number(numbers[name]);
    try { act("report",payload); } catch (e) { setError(e.message); }
  }
  return (
    <form className="so-form" onSubmit={submit}>
      <p className="wide">Use totals for this test only. Count distinct buyers who paid or made a deposit. Include refunded orders in the payment count.</p>
      <p className="so-hint wide">Plan · {plan.sample} visitors or {new Date(plan.deadline).toLocaleDateString()} · {dollars(plan.budget)} limit</p>
      {state.sample && <button className="so-outline wide" type="button"
        onClick={()=>setFields({visits:600,payments:6,refunds:0,spent:Math.min(120,plan.budget),closed:true})}>
        <Icon name="flask" size={17}/> Use example numbers
      </button>}
      {field("Visitors","visits")}{field("Payments","payments")}{field("Refunds","refunds")}{field("Spent ($)","spent")}
      <label className="wide so-check"><input type="checkbox" checked={fields.closed || false} onChange={e=>setFields({...fields,closed:e.target.checked})}/>The test has ended</label>
      <p className="wide so-hint">{state.sample ? "Practice figures only. This example cannot establish demand." : "Founder-reported totals. No payment account is connected."}</p>
      {error && <p className="so-error wide" role="alert">{error}</p>}
      <button className="so-main wide">Evaluate results <Icon name="arrow" size={16}/></button>
    </form>
  );
}

export function PlanRules({state}) {
  const plan=thisTest(state,"approveTest")?.output.plan || testPlan(state,Date.now());
  return <div className="test-rules">
    <h3>What earns a build?</h3>
    <ul>
      <li>At least {plan.minimum} payments, with refunds at or below {percent(plan.refunds)}.</li>
      <li>At least {percent(plan.confidence)} confidence the payment rate beats {percent(plan.rate)}.</li>
      <li>Less than {dollars(plan.maxCost)} spent per buyer, within a {dollars(plan.budget)} test limit.</li>
    </ul>
    <p>Stop at {plan.sample} visitors, the budget limit or {plan.days} days. At most {plan.retries} retries share the budget.</p>
    <p className="so-hint">Startup OS v0.1 · Example rules. Numbers Keeper uses a uniform starting assumption for the payment rate.</p>
  </div>;
}

export function Settings({team,open,finish}) {
  const [error,setError] = useState("");
  const [pending,setPending] = useState(false);
  const supported = ["available","downloadable","downloading"].includes(team.model);
  return <div className="so-stack">
    <h3>How your team works</h3>
    <p>Local tools run the workflow, calculations and checks in this browser. Your brief stays here. Research uses your observations. No live services are connected.</p>
    <div className="so-inset">
      <h4>On-device AI · {team.ai ? "On" : supported ? "Optional" : "Unavailable"}</h4>
      <p>{supported ? "Let the browser’s model draft one part of each creative task. Rules and approvals stay fixed." :
        "This browser has no available writing model. Your team uses local rules and templates."}</p>
      {supported && <button className="so-outline" disabled={pending || !!team.active} onClick={async()=>{
        setPending(true);
        try { await team.selectModel(!team.ai); }
        catch { setError("Could not start the browser model. Local tools remain available."); }
        finally { setPending(false); }
      }}>{pending ? "Preparing model…" : team.ai ? "Use local tools" : team.model==="available" ? "Enable on-device AI" : "Download and enable browser model"}</button>}
      {error && <p role="alert">{error}</p>}
    </div>
    <h3>Your workspace</h3>
    <p>{team.storage}. The model setting resets on reload. Pausing cancels the current task and keeps completed outputs.</p>
    <button className="so-outline" disabled={!!team.active} onClick={()=>open("brief")}>Edit brief</button>
    <button className="so-outline" disabled={!!team.active} onClick={()=>open("reset")}>Reset to the example</button>
    <button className="so-text" onClick={finish}>Back to today</button>
  </div>;
}

export function Reset({team,finish}) {
  return <div className="so-stack">
    <h3>Replace this workspace?</h3>
    <p>All local outputs and decisions will be cleared. The IvyLevel practice example will start at discovery.</p>
    <button className="so-main" onClick={()=>{team.changeBusiness(example,true);finish();}}>Clear and restart</button>
  </div>;
}
