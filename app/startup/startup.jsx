"use client";

import { useRef, useState } from "react";
import Drawer from "../drawer";
import { Icon, Logo } from "../icons";
import JourneyArt from "./art";
import useTeam from "./use-team";
import { phaseOf } from "./coordinator.js";
import { roles, jobs, phases, last, thisTest } from "./workers.js";
import { dollars } from "./rules.js";
import { BriefForm, ReportForm, Settings, Reset, PlanRules } from "./brief";
import { Activity, RoleList, RoleDetails, Receipt, DecisionBody, PlanView, TeamView, PhaseDetail, phaseRoles } from "./records";

const navigation = [
  ["Today","home","Overview"],["Plan","map","Strategy"],
  ["Team","team","Execution"],["Decisions","decisions","Decisions & Learning"],
];
const drawers = {
  new:"Start with your idea", brief:"Business brief", reset:"Reset workspace", settings:"Settings",
  receipt:"Work record", phase:"Business journey", role:"Team member", decision:"Your decision",
  rules:"Test rules", report:"Record test results", activity:"Team activity",
};

function nextAction(team) {
  const {state,active}=team;
  const {step,sample,profile}=state;
  if (state.paused) return ["Your team is paused.","Completed work is saved. Resume when you’re ready to continue.","Resume team","resume"];
  if (active) return [roles[jobs[active][1]][0] + " is working.",jobs[active][2] + " · The team will stop for your next decision.","Working…","wait"];
  if (step==="plan") return [
    state.lesson ? "Test what you learned." : sample ? "Will parents pay for a college planning session?" : "Will people pay for your idea?",
    "Your Chief of Staff will coordinate the research, offer and test plan. You decide whether to proceed.",
    "Run discovery","run"];
  if (jobs[step]) return ["Continue with the " + roles[jobs[step][1]][0] + ".","Next up · " + jobs[step][2] + ". The team will take it from there.","Continue work","run"];
  return ({
    testGate:["Your test plan is ready.","Review the offer and the rules for measuring demand. Approving locks the plan. Nothing is published or spent.","Review test plan","decision"],
    collect:["Did anyone pay?",sample ? "Try a set of practice figures. Your Numbers Keeper will apply the rules you approved." :
      "Run your test independently, then record aggregate results. The Numbers Keeper will check the evidence.","Record results","report"],
    buildGate:["Is it time to build?", (sample ? "The practice result" : "Your reported result") + " met the test rules. You decide whether the Builder should create a private prototype.","Review build decision","decision"],
    retryGate:["Try a different message?", "The test is inconclusive. The Marketer can try a new angle within the remaining budget.","Review the result","decision"],
    stopGate:["This test missed the mark.",last(state,"verdict")?.output.reason,"Review the result","decision"],
    launchGate:["Your prototype is ready.", "The Tester checked the private page. Inspect the work before moving to a practice launch.","Review prototype","decision"],
    learn:["What should your team test next?", "Your operations and support drafts are ready. Feed one observation back into discovery.","Start next cycle","decision"],
    blocked:["The team found a concern.",state.log.at(-1)?.output.summary + " No action was taken outside this workspace.","Review the issue","decision"],
    stopped:["This idea is on hold.","The team has stopped. Your records are available in Plan until you replace this brief.","Try a new idea","new"],
  })[step] || ["Your brief needs review.",profile.goal,"Review brief","brief"];
}

function Journey({team,open}) {
  const current=phaseOf(team.state);
  return <nav className="so-path" aria-label="Three phases">
    {phases.map(({name,question},i)=><button key={name} aria-current={i===current ? "step" : undefined}
      onClick={()=>open("phase",i)} className={i<current?"past":""}>
      <span className="so-number">{i<current?<Icon name="pass" size={18}/>:i+1}</span>
      <span><strong>{name}</strong><small>{question}</small></span>
      {i<2 && <Icon name="angle" size={19}/>}
    </button>)}
  </nav>;
}

function Action({team,open,run}) {
  const [,,text,action] = nextAction(team);
  return <button className="so-main" disabled={!team.ready || !!team.active}
    onClick={()=>action==="run" ? run(false) : action==="resume" ? team.command("resume") : open(action)}>
    {text}<Icon name={action==="run" ? "play" : "arrow"} size={17}/>
  </button>;
}

function Today({team,open,go,run}) {
  const {state,active}=team;
  const phase=phaseOf(state);
  const [heading,sub]=nextAction(team);
  const report=thisTest(state,"report");
  const workers=[...new Set(["chief",...phaseRoles[phase]])];
  const next=jobs[state.step]?.[1];
  const visible=workers.length>4 && next && workers.indexOf(next)>=4 ? ["chief",...workers.slice(-3)] : workers.slice(0,4);
  const current=state.log.filter(row=>row.cycle===state.cycle && row.actor!=="founder");
  return <>
    <Journey team={team} open={open}/>
    <section className="so-hero">
      <div className="so-lede">
        <p className="so-kicker"><Icon name={team.active ? "signal" : "ai"} size={18}/>
          {active ? "Team in progress" : state.paused ? "Paused" : jobs[state.step] ? "Chief of Staff" : "Your call"}</p>
        <h1 aria-live="polite">{heading}</h1>
        <p>{sub}</p>
        <div className="so-actions"><Action team={team} open={open} run={run}/>
          {!active && <button className="so-text" onClick={()=>state.step==="plan" ? open("brief") : go(1)}>
            {state.step==="plan" ? "Edit brief" : "See plan"} <Icon name="angle" size={16}/>
          </button>}
        </div>
      </div>
      <JourneyArt phase={phase}/>
    </section>
    <div className="so-split so-overview">
      <section className="so-card">
        <div className="so-between"><h2>Your team</h2><button className="so-text" onClick={()=>go(2)}>All 11 roles <Icon name="arrow" size={15}/></button></div>
        <RoleList team={team} ids={visible} open={open} short/>
      </section>
      <section className="so-card">
        {current.length ? <>
          <div className="so-between"><h2>Latest work</h2><button className="so-text" onClick={()=>open("activity")}>All work <Icon name="arrow" size={15}/></button></div>
          <Activity rows={current.slice(-3).reverse()} open={open}/>
        </> : <>
          <div className="so-between"><h2>Your brief</h2><button className="so-text" onClick={()=>go(1)}>View plan <Icon name="arrow" size={15}/></button></div>
          <p className="brief-goal">{state.lesson || state.profile.goal}</p>
          <p className="so-hint">For {state.profile.audience}</p>
          <div className="so-limits">
            <span><Icon name="clock" size={18}/>{state.profile.hours} hours a week</span>
            <span><Icon name="business" size={18}/>{dollars(state.profile.budget)} test budget</span>
          </div>
        </>}
        {report && <p className="so-hint">{report.output.source} · {report.output.report.payments} payments in {report.output.report.visits} visits</p>}
      </section>
    </div>
  </>;
}

function Inbox({team,open,run}) {
  const [title,description]=nextAction(team);
  const state=team.state;
  const waiting=!jobs[state.step] && state.step!=="stopped" && !state.paused;
  return <div className="so-stack">
    <h1>Decisions</h1>
    <section className="so-card so-stack">
      {waiting ? <><p className="so-kicker">Waiting for you</p><h3>{title}</h3><p>{description}</p><Action team={team} open={open} run={run}/></>
        : <><h3>No decision needed.</h3><p>{state.paused ? "The team is paused." : "Your Chief of Staff will bring the next decision here."}</p></>}
    </section>
    <section className="so-card so-stack">
      <h3>Your history</h3>
      <Activity rows={state.log.filter(row=>row.actor==="founder").reverse()} open={open}/>
    </section>
  </div>;
}

export default function Startup() {
  const team=useTeam();
  const {state,active}=team;
  const [tab,setTab]=useState(0);
  const [drawer,setDrawer]=useState(null);
  const original=useRef(null);
  const home=useRef(null);

  function close() {
    setDrawer(null);
    const old=original.current;
    original.current=null;
    requestAnimationFrame(()=>old?.focus({preventScroll:true}));
  }
  function open(kind,id) {
    if (!drawer) original.current=document.activeElement;
    setDrawer({kind,id,base:state});
  }
  function go(index) {
    original.current=null;
    setDrawer(null);
    setTab(index);
    window.scrollTo(0,0);
    requestAnimationFrame(()=>home.current?.focus({preventScroll:true}));
  }
  function run(one) {
    go(0);
    team.run(one);
  }
  function act(action, payload) {
    team.command(action,payload,drawer.base);
    go(0);
    if (["report","approveBuild","approveLaunch","learn","retry"].includes(action)) team.run();
  }
  const props = {team,open,go,run,act,state,id:drawer?.id,finish:()=>go(0)};
  const body=drawer && ({
    new:<BriefForm {...props} fresh/>, brief:<BriefForm {...props}/>, settings:<Settings {...props}/>, reset:<Reset {...props}/>,
    phase:<PhaseDetail {...props} selected={drawer.id}/>,role:<RoleDetails {...props}/>,receipt:<Receipt {...props}/>,
    rules:<PlanRules {...props}/>, decision:<DecisionBody {...props}/>, report:<ReportForm {...props}/>,
    activity:<Activity rows={[...state.log].reverse()} open={open}/>,
  })[drawer.kind];
  const page=[<Today key="today" {...props}/>,<PlanView key="plan" {...props}/>,<TeamView key="team" {...props}/>,<Inbox key="inbox" {...props}/>][tab];
  return <div className="startup">
    <div data-startup-surface inert={drawer ? true : undefined}>
      <header className="so-header"><div className="so-frame">
        <button className="so-logo" onClick={()=>go(0)}><Logo/>Startup OS</button>
        <nav className="so-nav" aria-label="Workspaces">
          {navigation.map(([name,icon,title],i)=><button key={name} aria-current={tab===i?"page":undefined} title={title}
            onClick={()=>go(i)}><Icon name={icon} size={18}/>{name}{i===3 && !jobs[state.step] && state.step!=="stopped" && !state.paused && <i/>}</button>)}
        </nav>
        <div className="so-controls">
          <button className="so-pause" disabled={!team.ready} aria-label={state.paused ? "Resume team" : "Pause team"}
            onClick={()=>team.command(state.paused?"resume":"pause")}><Icon name={state.paused?"play":"hold"} size={17}/>
              <span>{state.paused?"Resume":"Pause"} team</span></button>
          <button className="so-icon" aria-label="Settings" onClick={()=>open("settings")}><Icon name="gear"/></button>
        </div>
      </div></header>
      <main className="so-frame" ref={home} tabIndex={-1}>
        <div className="so-business">
          <div><strong>{state.profile.business}</strong><span><Icon name="flask" size={15}/>{state.sample ? "Practice example" : "Private draft"}</span></div>
          <button disabled={!team.ready || !!active} onClick={()=>open("new")}><Icon name="plus" size={17}/>Use my idea</button>
        </div>
        {team.message && <p className="so-error" role="alert">{team.message}</p>}
        {state.paused && tab!==0 && <p className="so-error">Team paused. Resume to continue.</p>}
        {page}
        <footer className="so-foot">
          <button className="so-text" onClick={()=>open("settings")}><Icon name="gear" size={16}/>{team.ai ? "On-device AI + local rules" : "Local tools · No AI model active"}</button>
          <span>No spending, publishing or messages · {team.storage}</span>
        </footer>
      </main>
    </div>
    {drawer && <Drawer mode="Startup OS" close={close} drawer={{
      title:drawers[drawer.kind],
      source:(state.sample ? "Practice example" : "Private draft") + (team.ai ? " · On-device AI + rules" : " · Local tools"),
      content:<div key={drawer.kind+"-"+drawer.id} className="so-drawer">{drawer.base!==state && ["report","decision","brief","new","reset"].includes(drawer.kind) ?
        <p>The plan changed. Close this view and reopen the current task.</p> : body}</div>,
    }}/>}
  </div>;
}
