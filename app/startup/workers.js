import { analyzeNotes } from "./research.js";
import { dollars, percent, rules, score, screen, testPrototype } from "./rules.js";

export const phases = [
  { name: "Discover", question: "Will people pay?", detail: "Find the problem, shape an offer and test demand." },
  { name: "Build", question: "What should we deliver?", detail: "Build the smallest useful version and check it." },
  { name: "Run & grow", question: "What brings people back?", detail: "Plan delivery, support customers and choose the next test." },
];

// The team works on one business, never on the platform's code or its deployment.
export const roles = {
  chief: ["Chief of Staff", "Turns your goal into a plan, assigns the work and brings decisions back to you.", "strategy"],
  researcher: ["Researcher", "Finds repeated phrases across your notes and prepares an interview question.", "search"],
  offer: ["Offer Designer", "Defines one offer, a test price and what the customer receives.", "product"],
  marketer: ["Marketer", "Drafts an interest page and a small test. Nothing is posted.", "signal"],
  safety: ["Safety Checker", "Flags risky promises and contact details. A clear check never gives permission to publish.", "shield"],
  numbers: ["Numbers Keeper", "Applies the rules you approved to reported payments, cost and refunds.", "business"],
  builder: ["Builder", "Builds a downloadable private prototype and writes its delivery requirements.", "build"],
  tester: ["Tester", "Checks the prototype against the approved offer and records any mismatch.", "pass"],
  ops: ["Ops Manager", "Prepares a delivery checklist sized to your week.", "book"],
  sales: ["Sales Helper", "Drafts an opt-in follow-up and leaves it unsent.", "mail"],
  support: ["Support Rep", "Drafts an answer and identifies questions that need a person.", "decisions"],
};
export const jobs = {
  plan: [0,"chief","Discovery brief"],
  research: [0,"researcher","Problem and interview question"],
  offer: [0,"offer","Offer and pricing"],
  ad: [0,"marketer","Interest page"],
  safety: [0,"safety","Copy review"],
  verdict: [0,"numbers","Demand verdict"],
  build: [1,"builder","Private prototype"],
  test: [1,"tester","Prototype checks"],
  ops: [2,"ops","Delivery checklist"],
  sales: [2,"sales","Follow-up draft"],
  support: [2,"support","Support answer"],
  growth: [2,"marketer","Next experiment"],
  review: [2,"safety","Message review"],
};

export const persona = {
  plan: "Prioritize one discovery task the founder can complete within the time limit.",
  research: "Write one open customer interview question about a recent example of the problem. No sales pitch.",
  offer: "Write one concrete deliverable for this offer. Describe what the buyer actually receives.",
  ad: "Write a short interest-page invitation using the deliverable. Make it clear this is an early concept.",
  build: "Write one acceptance criterion for handing the deliverable to the buyer.",
  ops: "Name the first action for preparing delivery after a booking.",
  sales: "Write a brief invitation intended only for someone who opted in. Do not imply prior contact.",
  support: "Explain what is included in plain language. Escalate requests outside that scope.",
  growth: "Write one question that could reveal why customers would return.",
};

export function last(state, task) {
  return state.log.findLast(row => row.task === task && row.cycle === state.cycle);
}

export function thisTest(state, task) {
  const row = last(state, task);
  return row?.round === state.round ? row : null;
}

function needs(state, ...tasks) {
  const rows = tasks.map(task => last(state, task));
  if (rows.some(row => !row)) throw Error("A required handoff is missing. Review the plan.");
  return rows;
}

// Input selection is explicit. A worker never receives authority to send, spend or deploy.
export function inputs(state) {
  if (state.step==="plan" && state.cycle>1) {
    const prior=state.log.at(-1);
    if (prior?.task!=="learn" || prior.cycle!==state.cycle-1) throw Error("The learning record is missing.");
    return [prior];
  }
  const upstream = {
    plan: [], research:["plan"], offer:["research"], ad:["offer"], safety:["ad","offer"],
    verdict:["approveTest","report"], build:["offer","ad","verdict","approveBuild"],
    test:["build","approveBuild"], ops:["test","approveLaunch","build"], sales:["offer","ops"],
    support:["ops","offer"], growth:["support","sales","verdict"], review:["sales","support","growth"],
  };
  return needs(state, ...upstream[state.step]);
}

export function work(state, rows, line, now) {
  const p = state.profile;
  const [a,b,c] = rows.map(row => row.output);
  const note = (summary, facts, extra = {}) => ({ summary, facts, ...extra });
  switch (state.step) {
    case "plan": {
      const focus = state.lesson || p.problem;
      return note(line || "Test one paid offer for " + p.audience + " before building it.",
        [["Goal",p.goal],["This week",p.hours + " hours available"],["Spending ceiling",dollars(p.budget)],["First question",focus],
          ...(a?.feedback ? [["Prior repeat buyers",a.feedback.returned+" of "+a.feedback.served+" served · "+(state.sample?"Practice figures":"Founder-reported")]] : [])],
        {focus, audience:p.audience});
    }
    case "research": {
      const research=analyzeNotes(p.notes);
      const topic=research.themes[0]?.phrase;
      const question = line || (topic ? "Tell me about the last time “"+topic+"” came up. What did you try, and what did it cost?" :
        "When did you last run into this problem, and what did you try or pay for?");
      const findings=research.count ? [
        ["Evidence reviewed",research.distinct+" distinct notes from "+research.count+" provided"],
        ...(topic ? research.themes.map(t=>["Repeated phrase","“"+t.phrase+"” · Notes "+t.notes.join(", ")]) :
          [["Repeated phrases","None found across distinct notes"]]),
        ["Limit","Repeated words suggest a question. They do not establish willingness to pay."],
        ...research.rows.map((text,i)=>["Note "+(i+1),text]),
      ] : [];
      return note(a.focus, [["Audience",a.audience],["Ask next",question],["Source",state.lesson ? "Your prior observation and original brief" : "Your brief · Hypothesis only"],["Independent demand evidence","Unknown"], ...findings],
        {problem:a.focus, question, themes:research.themes});
    }
    case "offer": {
      const product = p.offer || "Starter session for " + p.audience;
      const delivery = line || (p.offer ? "One " + product + " with a written next step." : "One 30-minute session and a one-page action plan.");
      return note(product + " · " + dollars(p.price), [["Problem",a.problem],["Included",delivery],["Test price",dollars(p.price)],["Target cost per buyer","Below " + dollars(p.maxCost)]],
        {product, price:p.price, delivery, problem:a.problem, topic:a.themes[0]?.phrase || null});
    }
    case "ad": {
      const headline = [a.product, "A first step for " + p.audience, "Inside the " + a.product][state.round];
      const opener = a.topic ? "Is “"+a.topic+"” a recurring issue? " : "";
      const copy = line || [opener + a.delivery + " We’re testing interest at " + dollars(a.price) + ". Would this help?",
        "Does this sound familiar? " + a.problem + " We’re testing " + a.product + " at " + dollars(a.price) + ".",
        "What you would get for " + dollars(a.price) + " — " + a.delivery + " Would you try it?"][state.round];
      return note(headline, [["Invitation draft",copy],["Channel",p.budget ? "Interest page · draft only" : "Unpaid interviews · draft only"],["Published","No"]], {headline,copy});
    }
    case "safety":
    case "review": {
      const flags = screen(JSON.stringify(rows.map(row => row.output.facts.concat(row.output.summary))));
      return note(flags.length ? "Hold these drafts for revision." : "No matching claim or contact flags in the drafts.",
        [["Finding",flags.join(" ") || "Checked for promises, links and contact details."],["Boundary","No approval to send or publish. No legal review."]], {blocked:flags.length > 0});
    }
    case "verdict": {
      const result = score(a.plan, b.report, state.round, now);
      return note(result.reason, [
        ["Paid orders",b.report.payments + " of " + b.report.visits + " visitors"],
        ["Chance of beating " + percent(a.plan.rate),percent(result.confidence)],
        ["Spend per buyer",dollars(result.cost)],["Refund rate",percent(result.refundRate)],
        ["Data",b.source],["Calculation","Uniform Beta prior · Rules fixed before reporting"],
      ],result);
    }
    case "build": {
      const contract=rows[3].output.contract;
      const steps = ["Choose " + a.product + " at " + dollars(a.price) + ".", a.delivery,
        line || "Check that the customer received the agreed deliverable and record their feedback."];
      const prototype = { version:contract.version, product:a.product, price:a.price, copy:b.copy, headline:b.headline, steps, action:"Preview only" };
      return note("A private first version of " + a.product + " is ready.", [
        ["Approved version",contract.version],["Requirement",p.goal],["Scope",a.delivery],["Reason",c.summary],["Acceptance check",steps[2]],
        ["Excluded","Public launch, payment collection and contact forms"],
      ],{prototype});
    }
    case "test": {
      const result = testPrototype(a.prototype,b.contract,b.contract);
      return note(result.passed ? "The private prototype met every local check." : "The prototype needs revision.",
        result.checks.map(([name,pass]) => [name,pass ? "Passed" : "Blocked"]),result);
    }
    case "ops": {
      const first = line || "Confirm the agreed scope of " + c.prototype.product + ".";
      return note("Prepare one delivery before increasing volume.",[["Prepare",first],["Deliver",c.prototype.steps[1]],["Close",c.prototype.steps[2]],["Weekly limit",p.hours + " hours · actual capacity unknown"]], {first});
    }
    case "sales":
      return note("Draft for interested people who opted in.",[["Message",line || "Would you like details about " + a.product + " at " + dollars(a.price) + "? We can share what is included."],["Before sending",b.first + " Confirm opt-in."]]);
    case "support":
      return note("A first answer to “What’s included?”", [["Draft",line || "The offer includes " + b.delivery],["Check first",a.first],["Ask a person","Escalate refunds, complaints and anything outside the agreed scope."]]);
    case "growth": {
      const question = line || "What would make " + p.audience + " want to use this offer a second time?";
      return note(question,[["Why now",c.summary],["Sources",a.summary + " " + b.summary],["Next measure","Record repeat buyers or referrals. Both are unknown."]],{question});
    }
    default: throw Error("The team is waiting for a decision.");
  }
}

export function nextAfter(task, output) {
  const path = {plan:"research",research:"offer",offer:"ad",ad:"safety",safety:"testGate",
    build:"test",test:"launchGate",ops:"sales",sales:"support",support:"growth",growth:"review",review:"learn"};
  if (output.blocked || (task === "test" && !output.passed)) return "blocked";
  if (task === "verdict") return ({propose:"buildGate",collect:"collect",retry:"retryGate",stop:"stopGate"})[output.verdict];
  return path[task];
}

export function testPlan(state, at) {
  const previous = last(state,"approveTest")?.output.plan;
  return {...rules, budget:previous ? Math.max(0, previous.budget - last(state,"report").output.report.spent) : state.profile.budget,
    maxCost:state.profile.maxCost, deadline:at + rules.days * 86400000};
}
