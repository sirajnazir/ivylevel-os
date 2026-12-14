import { readNotes } from "./research.js";
import { integer, screen, dollars, percent } from "./rules.js";
import { jobs, inputs, work, nextAfter, last, persona, testPlan } from "./workers.js";

export const example = {
  business:"IvyLevel", goal:"Help families plan for college with confidence.",
  audience:"parents of high school students", problem:"Families are unsure which college preparation tasks should come first.",
  offer:"College planning session", hours:5, price:95, budget:150, maxCost:25,
};

const gates = {
  testGate:0, collect:0, buildGate:0, retryGate:0, stopGate:0, launchGate:1, learn:2,
};
export function phaseOf(state) {
  return jobs[state.step]?.[0] ?? gates[state.step] ?? state.log.at(-1)?.phase ?? 0;
}

export function validateProfile(profile) {
  const result = {};
  for (const key of ["business","goal","audience","problem","offer"]) {
    const value = profile[key]?.trim();
    if (typeof value !== "string" || (!value && key !== "offer") || value.length > 180) throw Error("Fill in the short business brief.");
    if (screen(value).some(flag => flag.includes("contact"))) throw Error("Keep contact details and links out of your brief.");
    result[key] = value;
  }
  result.notes = readNotes(profile.notes).join("\n");
  result.hours = integer(profile.hours,1,168);
  result.price = integer(profile.price,1);
  result.budget = integer(profile.budget);
  result.maxCost = integer(profile.maxCost,1,result.price);
  return result;
}

export function createBusiness(profile = example, sample = true, now = Date.now()) {
  return { version:1, profile:validateProfile(profile), sample, step:"plan", paused:false, cycle:1, round:0,
    created:now, log:[], lesson:"", revision:0 };
}

export function restore(raw) {
  const s = JSON.parse(raw);
  if (!s || s.version !== 1 || !Number.isInteger(s.revision) || !Array.isArray(s.log) ||
    !(Object.hasOwn(jobs,s.step) || Object.hasOwn(gates,s.step) || ["stopped","blocked"].includes(s.step))) throw Error("Unknown save format");
  validateProfile(s.profile);
  for (const [i,row] of s.log.entries()) {
    if (row.id !== i + 1 || !Array.isArray(row.output?.facts) || !Array.isArray(row.from) || !row.from.every(id => id > 0 && id <= i)) throw Error("Invalid activity");
  }
  return s;
}

function append(s, event, step, changes={}) {
  return {...s, step, revision:s.revision+1, log:[...s.log, {
    id:s.log.length+1, cycle:s.cycle, round:s.round, phase:phaseOf(s), ...event,
  }], ...changes};
}

export function statusOf(state, role, active = null) {
  if (active && jobs[active][1] === role) return "Working";
  if (jobs[state.step]?.[1] === role) return state.paused ? "Paused" : "Ready";
  const recent = state.log.findLast(row => row.cycle === state.cycle && row.actor === role);
  if (recent?.output.blocked || recent?.output.passed === false) return "Flagged";
  if (recent) return "Work ready";
  if (state.step === "stopped") return "Stopped";
  const phase = Object.values(jobs).find(([,owner]) => owner === role)?.[0];
  return phase > phaseOf(state) ? (phase === 1 ? "At build" : "After launch") : "Waiting";
}

// Return a proposed result. Only commitJob may install it, after checking its input revision.
export async function runJob(state, draft, signal, clock = Date.now) {
  if (state.paused || !Object.hasOwn(jobs,state.step)) throw Error("This step needs the founder.");
  const task = state.step;
  const [,actor,title] = jobs[task];
  const rows = inputs(state);
  let line = "";
  if (draft && persona[task]) {
    line = await draft({actor, task, instruction:persona[task], profile:state.profile,
      evidence:rows.map(({output}) => ({summary:output.summary,facts:output.facts})), lesson:state.lesson,
      round:state.round},signal);
    if (typeof line !== "string" || !line.trim() || line.length > 500 || screen(line).some(flag => flag.includes("contact"))) {
      throw Error("The draft was empty, too long or included contact details. Retry or use local tools.");
    }
    line = line.trim();
  }
  signal?.throwIfAborted();
  const at = clock();
  return { revision:state.revision, created:state.created, event:{
    task, actor, title, at, source:line ? "On-device AI" : "Local rules", from:rows.map(row=>row.id),
    output:work(state,rows,line,at),
  }};
}

export function commitJob(state, proposal) {
  if (state.paused || state.revision !== proposal.revision || state.created !== proposal.created ||
      state.step !== proposal.event.task || !Object.hasOwn(jobs,state.step)) return state;
  const {event} = proposal;
  return append(state,event,nextAfter(event.task,event.output));
}

// Every consequential transition needs an explicit founder event for this revision.
// No worker receives this function, a credential or an external write tool.
export function decide(state, action, payload = {}, revision = state.revision, at = Date.now()) {
  if (revision !== state.revision) return state;
  if (action === "pause" || action === "resume") {
    if (state.paused === (action === "pause")) return state;
    return {...state, paused:action === "pause", revision:revision+1};
  }
  if (state.paused) throw Error("Resume your team first.");
  const event = (title,summary,step,extra={},changes={}) => append(state,{
    actor:"founder", task:action, at, title, source:state.sample ? "Practice decision" : "Founder input",
    from:state.log.length ? [state.log.at(-1).id] : [], output:{summary,facts:[],...extra},
  },step,changes);
  if (action === "stop" && state.step !== "stopped") return event("Stopped","No further work was assigned.","stopped");
  if (action === "approveTest" && state.step === "testGate") {
    const plan=testPlan(state,at);
    return event("Test plan approved","Rules locked for this test. No money spent and no page published.","collect",{
      plan, facts:[["Budget limit",dollars(plan.budget)],["Target",percent(plan.rate)],["Stop date",new Date(plan.deadline).toLocaleDateString("en-US")]],
    });
  }
  if (action === "report" && state.step === "collect") {
    const {visits,payments,refunds,spent,closed} = payload;
    integer(visits,1); integer(payments,0,visits); integer(refunds,0,payments); integer(spent);
    const report={visits,payments,refunds,spent,closed:closed===true};
    const before=last(state,"report");
    if (before?.round === state.round && ["visits","payments","refunds","spent"].some(k => report[k] < before.output.report[k])) {
      throw Error("Use cumulative totals for the same test. They cannot go down.");
    }
    const source=state.sample ? "Practice figures" : "Founder-reported totals · Unverified";
    return event("Results recorded",source,"verdict",{report,source,facts:[["Visitors",visits],["Payments",payments],["Refunds",refunds],["Spend",dollars(spent)]]});
  }
  if (action === "retry" && state.step === "retryGate" && state.round < last(state,"approveTest").output.plan.retries) {
    return event("Revise the invitation","Keep the offer and change the message. Unused budget carries forward.","ad",{}, {round:state.round+1});
  }
  if (action === "approveBuild" && state.step === "buildGate") {
    const offer=last(state,"offer"), ad=last(state,"ad"), verdict=last(state,"verdict");
    const version=state.cycle+"."+(state.round+1);
    const contract={ version, product:offer.output.product, price:offer.output.price, delivery:offer.output.delivery,
      headline:ad.output.headline, copy:ad.output.copy, evidence:[offer.id,ad.id,verdict.id] };
    return event("Build approved","Prepare a private prototype only.","build",{contract,
      facts:[["Build version",version],["Product",contract.product],["Delivery",contract.delivery],
        ["Price",dollars(contract.price)],["Required checks","Offer, copy, delivery, no checkout or contact form, safe claims"]]});
  }
  if (action === "approveLaunch" && state.step === "launchGate" && last(state,"test")?.output.passed) {
    return event("Practice launch approved","Prepare delivery and follow-up drafts. No release or message was sent.","ops");
  }
  if (action === "learn" && state.step === "learn") {
    const lesson=payload.lesson?.trim();
    if (!lesson || lesson.length>180 || screen(lesson).some(flag=>flag.includes("contact"))) throw Error("Add one short observation without contact details.");
    const measured = payload.served != null || payload.returned != null;
    const feedback = measured ? {
      served:integer(payload.served,1), returned:integer(payload.returned,0,payload.served),
    } : null;
    const facts=measured ? [["Customers served",feedback.served],["Came back",feedback.returned],
      ["Repeat use",percent(feedback.returned/feedback.served)],["Source",state.sample ? "Practice figures" : "Founder-reported · Unverified"]] : [["Repeat use","Unknown"]];
    return event("Next discovery question",lesson,"plan",{feedback,facts}, {cycle:state.cycle+1,round:0,lesson});
  }
  throw Error("This decision is not available at the current step.");
}

export async function coordinate({read,write,draft,signal,onStart,one=false,afterStep=async()=>{}}) {
  while (!signal.aborted) {
    const current = read();
    if (current.paused || !Object.hasOwn(jobs,current.step)) break;
    onStart(current.step);
    const proposal = await runJob(current,draft,signal);
    signal.throwIfAborted();
    const latest = read();
    const next=commitJob(latest,proposal);
    if (latest === next) return;
    write(next);
    if (one) return;
    await afterStep();
  }
}
