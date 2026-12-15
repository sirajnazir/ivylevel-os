import { useState } from "react";
import { Icon } from "../icons";
import { roles, phases, jobs, last, thisTest, testPlan } from "./workers.js";
import { statusOf, phaseOf } from "./coordinator.js";
import { dollars, previewHTML, percent } from "./rules.js";
import { PlanRules } from "./brief";

export const phaseRoles = [
  ["chief","researcher","offer","marketer","safety","numbers"],
  ["builder","tester"],
  ["ops","sales","support","marketer","safety"],
];

export function Avatar({role}) {
  return <span aria-hidden="true" className={"so-avatar av-"+role}><Icon name={role === "founder" ? "human" : roles[role][2]} size={19}/></span>;
}

export function Facts({items}) {
  return <dl className="so-facts">{items.map(([name,value],i)=>
    <div key={i}><dt>{name}</dt><dd>{value ?? "Unknown"}</dd></div>)}</dl>;
}

export function Activity({rows,open}) {
  if (!rows.length) return <p className="so-hint">No records yet. Your team will leave its work here.</p>;
  return <ol className="so-activity">
    {rows.map(row => <li key={row.id}>
      <button onClick={()=>open("receipt",row.id)}>
        <Avatar role={row.actor}/><span><strong>{row.title}</strong><small>{row.actor==="founder" ? "You" : roles[row.actor][0]} · {row.source}</small></span>
        <Icon name="angle" size={16}/>
      </button>
    </li>)}
  </ol>;
}

export function Receipt({state,id,open}) {
  const row=state.log.find(item=>item.id===id);
  if (!row) return <p>This record is no longer available in the current workspace.</p>;
  const from=state.log.filter(item=>row.from.includes(item.id));
  return <div className="so-stack">
    <p className="so-kicker">{row.actor === "founder" ? "You" : roles[row.actor][0]} · {phases[row.phase].name}</p>
    <h3>{row.title}</h3>
    <p>{row.output.summary}</p>
    <Facts items={row.output.facts}/>
    {row.output.prototype && <Prototype product={row.output.prototype}/>}
    <h4>Inputs</h4>
    {from.length ? <Activity rows={from} open={open}/> : <p>Founder brief · {state.profile.business} · {state.profile.goal}</p>}
    <p className="so-hint">Record {row.id} · Cycle {row.cycle} · {row.source} · {new Date(row.at).toLocaleString()}</p>
  </div>;
}

export function Prototype({product}) {
  return <div className="so-prototype">
    <p className="so-kicker">Private page · No checkout</p>
    <h3>{product.headline}</h3>
    <p>{product.copy}</p>
    <strong>{product.product} · {dollars(product.price)}</strong>
    <ol>{product.steps.map((step,i)=><li key={i}>{step}</li>)}</ol>
    <button className="so-outline" onClick={()=>{
      const url = URL.createObjectURL(new Blob([previewHTML(product)],{type:"text/html"}));
      const link = document.createElement("a"); link.href=url; link.download="Private-prototype.html";
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
    }}><Icon name="download" size={17}/> Download prototype</button>
  </div>;
}

export function RoleList({ids,team,open,short=false}) {
  return <ul className={"so-members" + (short ? " compact" : "")}>
    {ids.map(id=>{
      const status=statusOf(team.state,id,team.active);
      return <li key={id}>
        <button data-worker={id} onClick={()=>open("role",id)}>
          <Avatar role={id}/>
          <span className="member-name"><strong>{roles[id][0]}</strong>
            {!short && <small>{roles[id][1]}</small>}</span>
          <span className="worker-state" data-status={status}>{status}</span>
          <Icon name="angle" size={16}/>
        </button>
      </li>;
    })}
  </ul>;
}

export function RoleDetails({team,id,open,run}) {
  const {state} = team;
  const status=statusOf(state,id,team.active);
  const history=state.log.filter(item=>item.actor===id).reverse();
  const task=jobs[state.step];
  const dependencies=Object.values(jobs).filter(([,worker])=>worker===id).map(([phase,,title])=>[phases[phase].name,title]);
  return <div className="so-stack">
    <div className="so-person"><Avatar role={id}/><h3>{roles[id][0]}</h3><span className="worker-state" data-status={status}>{status}</span></div>
    <p>{roles[id][1]}</p>
    <Facts items={dependencies}/>
    {status==="Ready" && !team.active ? <button className="so-main" onClick={()=>run(true)}>Run this task <Icon name="play" size={16}/></button> :
      <p className="so-hint">{team.state.paused ? "Resume the team to assign work." : task && task[1] !== id ?
        roles[task[1]][0] + " has the next task." : "The Chief of Staff assigns work when the required evidence is ready."}</p>}
    <h4>Work history</h4>
    <Activity rows={history} open={open}/>
  </div>;
}

export function TeamView({team,open,run}) {
  const [group,setGroup]=useState(-1);
  const {state,active}=team;
  const next=jobs[state.step];
  return <div className="so-stack">
    <div className="so-between">
      <div><h1>Your team</h1><p>One Chief of Staff coordinates ten specialists. Select a role to inspect its work.</p></div>
      {next && !state.paused && <button className="so-main" disabled={!!active} onClick={()=>run(false)}>
        {active ? "Working…" : "Run until my next decision"} <Icon name="play" size={15}/>
      </button>}
    </div>
    <div className="so-chips" role="group" aria-label="Filter team by phase">
      <button aria-pressed={group===-1} onClick={()=>setGroup(-1)}>All {Object.keys(roles).length}</button>
      {phases.map((phase,i)=><button key={phase.name} aria-pressed={group===i} onClick={()=>setGroup(i)}>{phase.name}</button>)}
    </div>
    <section className="so-card"><RoleList ids={group===-1 ? Object.keys(roles) : [...new Set(["chief", ...phaseRoles[group]])]} team={team} open={open}/></section>
  </div>;
}

export function PhaseDetail({selected,team,open}) {
  const phase=phases[selected];
  const state=team.state;
  const recent=state.log.filter(row=>row.phase===selected && row.cycle===state.cycle).reverse();
  const status=phaseOf(state)===selected ? "Current phase" : phaseOf(state)>selected ? "Earlier phase" : "Coming up";
  return <div className="so-stack">
    <p className="so-kicker">{status} · {phase.name}</p>
    <h3>{phase.question}</h3>
    <p>{phase.detail}</p>
    <div className="so-inset">
      <h4>Your decision</h4>
      <p>{["Approve the test rules first. Build only if the numbers support it and you agree.",
        "Review the prototype and its checks before a practice launch. A real release requires separate independent review and your acceptance.",
        "Choose one customer observation to carry into discovery. No customer messages are sent."][selected]}</p>
    </div>
    <RoleList ids={phaseRoles[selected]} team={team} open={open} short/>
    {recent.length>0 && <><h4>Work this cycle</h4><Activity rows={recent} open={open}/></>}
  </div>;
}

export function PlanView({team,open}) {
  const state=team.state;
  const p=state.profile;
  const report=thisTest(state,"report");
  const result=thisTest(state,"verdict");
  const test=thisTest(state,"approveTest");
  const artifact=last(state,"build");
  const research=last(state,"research");
  const prior=state.log.findLast(row=>row.task==="learn");
  const repeat=prior?.output.feedback;
  const total=state.log.filter(row=>row.task==="report").reduce((map,row)=>map.set(row.cycle+"-"+row.round,row.output.report.spent),new Map());
  return <div className="so-stack">
    <div className="so-between"><div><h1>Business plan</h1><p>Your goal, the proof you need and the work behind it.</p></div>
      <button className="so-outline" disabled={!!team.active} onClick={()=>open("brief")}><Icon name="edit" size={16}/> Edit brief</button>
    </div>
    <div className="so-split">
      <section className="so-card so-stack">
        <p className="so-kicker">Objective</p>
        <h3>{p.goal}</h3>
        <Facts items={[
          ["Audience",p.audience],["Problem",state.lesson || p.problem],
          ["Strategy","Test a small paid offer before committing to a build."],
          ["Offer",last(state,"offer")?.output.product || p.offer || "To be proposed"],
          ["Price",dollars(p.price)],["Time available",p.hours+" hours per week"],
        ]}/>
        {research && <button className="so-text" onClick={()=>open("receipt",research.id)}>See research <Icon name="angle" size={16}/></button>}
        <p className="so-hint">{state.sample ? "Illustrative brief" : "Your input"} · {new Date(state.created).toLocaleString()}</p>
      </section>
      <section className="so-card so-stack">
        <p className="so-kicker">Key result · Paid demand</p>
        <h3>{report ? report.output.report.payments+" payments from "+report.output.report.visits+" visits" : "Can we win at least four paying customers?"}</h3>
        <p>{result?.output.reason || "No results recorded. Payment evidence comes from a test you report."}</p>
        <Facts items={[
          ["Cost per buyer",dollars(result?.output.cost)],["Total reported spend",total.size ? dollars([...total.values()].reduce((sum,n)=>sum+n,0)) : "Unknown"],
          ["Test budget",dollars(test?.output.plan.budget ?? testPlan(state,Date.now()).budget)],["Prior repeat use",repeat ? percent(repeat.returned/repeat.served)+" · "+repeat.returned+" of "+repeat.served+" served" : "Unknown"],
        ]}/>
        {repeat && <button className="so-text" onClick={()=>open("receipt",prior.id)}>Cycle {prior.cycle} · {state.sample ? "Practice figures" : "Founder-reported"} <Icon name="angle" size={16}/></button>}
        {report && <p className="so-hint">{report.output.source} · {new Date(report.at).toLocaleString()}</p>}
        <button className="so-text" onClick={()=>open("rules")}>See decision rules <Icon name="angle" size={16}/></button>
      </section>
    </div>
    <div className="so-card so-stack">
      <h3>Roadmap</h3>
      {phases.map((item,i)=><button className="so-line" key={item.name} onClick={()=>open("phase",i)}>
        <strong>{i+1}. {item.name}</strong><span>{item.detail}</span><Icon name="angle" size={17}/>
      </button>)}
    </div>
    {artifact && <Prototype product={artifact.output.prototype}/>}
    <section className="so-card so-stack"><h3>Activity</h3>
      <Activity rows={[...state.log].reverse()} open={open}/>
    </section>
  </div>;
}

export function DecisionBody({team, act, open}) {
  const {state}=team;
  const {step}=state;
  const verdict=last(state,"verdict")?.output;
  const ad=last(state,"ad")?.output;
  const [lesson,setLesson]=useState("");
  const [served,setServed]=useState("");
  const [returned,setReturned]=useState("");
  function nextCycle() {
    const values={lesson};
    if (served || returned) {
      if (!served || !returned) { setError("Enter both customer counts or leave both blank."); return; }
      Object.assign(values,{served:Number(served),returned:Number(returned)});
    }
    try { act("learn",values); } catch (e) { setError(e.message); }
  }
  const [error,setError]=useState("");
  const stop=<button className="so-text" onClick={()=>act("stop")}>Stop this idea</button>;
  return <div className="so-stack">
    {step==="testGate" && <>
      <p className="so-kicker">Marketer · Private draft</p>
      <h3>{ad.headline}</h3><p>{ad.copy}</p>
      <p className="so-hint">{last(state,"safety").output.summary} No publishing or spending is connected.</p>
      <PlanRules state={state}/>
      <button className="so-main" onClick={()=>act("approveTest")}>Approve test plan</button>
      <button className="so-outline" onClick={()=>open("brief")}>Revise brief</button>{stop}
    </>}
    {["retryGate","buildGate","stopGate"].includes(step) && <>
      <h3>{verdict.reason}</h3><Facts items={verdict.facts}/>
      {step==="buildGate" && <>
        <h4>Private build · Version {state.cycle}.{state.round+1}</h4>
        <p>{last(state,"offer").output.summary}</p>
        <p>{last(state,"offer").output.delivery}</p>
        <p className="so-hint">The Tester checks the approved offer, copy, delivery steps, policy flags and absence of checkout or contact forms. No release is authorized.</p>
        <button className="so-main" onClick={()=>act("approveBuild")}>Approve build</button>
      </>}
      {step==="retryGate" && <button className="so-main" onClick={()=>act("retry")}>Revise the message</button>}
      {stop}
    </>}
    {step==="launchGate" && <>
      <Prototype product={last(state,"build").output.prototype}/>
      <h4>Tester · Automated checks</h4><Facts items={last(state,"test").output.facts}/>
      <p>Independent live verification and release approval are unknown. A practice launch prepares drafts only.</p>
      <button className="so-main" onClick={()=>act("approveLaunch")}>Approve practice launch</button>{stop}
    </>}
    {step==="learn" && <>
      <h3>{last(state,"growth").output.question}</h3>
      <p>Bring one new observation back to your Researcher. Earlier results stay in Activity.</p>
      <label className="so-input">Next problem or customer observation
        <textarea value={lesson} onChange={e=>setLesson(e.target.value)} maxLength={180} placeholder="Leave out personal details."/>
      </label>
      <details className="so-notes">
        <summary>Repeat customers (optional)</summary>
        <div className="so-form">
          <label>Customers served<input name="served" type="number" min={1} max={100000} value={served} onChange={e=>setServed(e.target.value)}/></label>
          <label>Who returned<input name="returned" type="number" min={0} max={100000} value={returned} onChange={e=>setReturned(e.target.value)}/></label>
        </div>
        <p className="so-hint">{state.sample?"Practice figures":"Your unverified totals"} for the same group. Leave both blank if unknown.</p>
      </details>
      {error && <p role="alert">{error}</p>}
      <button className="so-main" onClick={nextCycle}>Start the next discovery</button>
    </>}
    {step==="blocked" && <>
      <h3>Fix the flagged work first.</h3>
      <Facts items={state.log.at(-1).output.facts}/>
      <button className="so-main" onClick={()=>open("brief")}>Revise brief</button>{stop}
    </>}
  </div>;
}
