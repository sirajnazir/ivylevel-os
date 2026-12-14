import test from "node:test";
import assert from "node:assert/strict";
import { example, createBusiness, coordinate, statusOf, phaseOf, decide, commitJob, restore, runJob } from "../app/startup/coordinator.js";
import { roles, last, thisTest, testPlan } from "../app/startup/workers.js";
import { modelStatus, deviceDraft } from "../app/startup/device.js";
import { probability, score, previewHTML, testPrototype } from "../app/startup/rules.js";

const paid = { visits:600, payments:6, spent:120, refunds:0 };
async function run(s, options={}) {
  const controller = new AbortController();
  await coordinate({ signal:controller.signal, read:()=>s, write:next=>{s=next;}, onStart:()=>{}, ...options });
  return s;
}
async function report(s, data = paid) {
  return await run(decide(decide(s,"approveTest"),"report",data));
}

test("one founder brief, three phases, eleven workers, four founder actions and a learning loop",async()=>{
  let s=createBusiness();
  assert.equal(statusOf(s,"chief"),"Ready");
  assert.equal(statusOf(s,"researcher"),"Waiting");
  assert.equal(statusOf(s,"builder"),"At build");
  assert.equal(statusOf(s,"support"),"After launch");
  s=await run(s);
  assert.equal(s.step,"testGate");
  assert.equal(s.log.length,5);
  assert.equal(phaseOf(s),0);
  assert.throws(()=>decide(s,"approveBuild"));
  await assert.rejects(runJob(s),/needs the founder/);
  assert.equal(await run(s),s);
  s=await report(s);
  assert.equal(s.step,"buildGate");
  assert.equal(last(s,"report").output.source,"Practice figures");
  assert.throws(()=>decide(s,"approveLaunch"));
  assert.equal(last(s,"build"),undefined);
  s=await run(decide(s,"approveBuild"));
  assert.equal(phaseOf(s),1);
  assert.equal(s.step,"launchGate");
  assert.equal(last(s,"test").output.checks.length,5);
  assert.equal(last(s,"test").output.passed,true);
  assert.equal(last(s,"build").output.prototype.price,example.price);
  s=await run(decide(s,"approveLaunch"));
  assert.equal(phaseOf(s),2);
  assert.equal(s.step,"learn");
  assert.equal(s.log.length,17);
  assert.deepEqual(new Set(s.log.map(row=>row.actor)),new Set(["founder",...Object.keys(roles)]));
  for (const event of s.log.slice(1)) {
    assert.ok(event.from.length && event.from.every(id=>id>0 && id<event.id));
    assert.ok(event.source && event.at && event.output.summary);
  }
  assert.deepEqual(restore(JSON.stringify(s)),s);
  s=await run(decide(s,"learn",{lesson:"Families need a simpler follow-up."}));
  assert.equal(last(s,"research").output.problem,"Families need a simpler follow-up.");
  assert.equal(last(s,"verdict"),undefined);
  assert.equal(s.cycle,2);
  assert.equal(s.step,"testGate");
});

test("the Numbers Keeper uses a fixed Beta posterior and all four gates",()=>{
  const plan = testPlan(createBusiness(),100);
  assert.ok(Math.abs(probability(6,600,.007)-.8674)<.0001);
  assert.ok(Math.abs(probability(1,600,.007)-.0768)<.0002);
  assert.ok(probability(1200,100000,.007)>.999);
  assert.ok(probability(0,100000,.007)>=0);
  const check = (fields,round=0,time=101) => score(plan,{...paid,...fields},round,time);
  assert.equal(check({}).verdict,"propose");
  assert.equal(check({refunds:2}).verdict,"retry");
  assert.equal(check({spent:150}).verdict,"retry");
  assert.equal(check({spent:151}).verdict,"stop");
  assert.equal(check({payments:1}).verdict,"stop");
  assert.equal(check({payments:0}).cost,null);
  assert.equal(check({visits:20,payments:3,spent:0}).verdict,"collect");
  assert.equal(check({visits:200,payments:0,spent:0},0,plan.deadline).verdict,"stop");
  assert.throws(()=>check({payments:601}));
  assert.throws(()=>check({refunds:7}));
  assert.throws(()=>check({spent:NaN}));
  assert.throws(()=>check({visits:0}));
});

test("retry shares one budget, uses a fresh test, changes the message and stops after two attempts",async()=>{
  let s=await run(createBusiness());
  const headlines=[];
  for (let i=0;i<3;i++) {
    assert.equal(testPlan(s,0).budget,150-50*i);
    assert.equal(thisTest(s,"report"),null);
    assert.equal(thisTest(s,"verdict"),null);
    headlines.push(last(s,"ad").output.headline);
    s=await report(s,{...paid,payments:5,spent:50});
    if (i<2) {
      assert.equal(s.step,"retryGate");
      s=await run(decide(s,"retry"));
    }
  }
  assert.equal(new Set(headlines).size,3);
  assert.equal(s.step,"stopGate");
  assert.throws(()=>decide(s,"retry"));
  assert.throws(()=>decide(s,"approveBuild"));
  assert.equal(decide(s,"stop").step,"stopped");
});

test("founder totals are unverified, cumulative and isolated from example evidence",async()=>{
  const s=await run(createBusiness({...example,budget:0},false));
  const before=await report(s,{visits:100,payments:0,refunds:0,spent:0});
  assert.equal(before.step,"collect");
  assert.match(last(before,"report").output.source,/Unverified/);
  assert.throws(()=>decide(before,"report",{...paid,visits:50,spent:0}),/cumulative/);
  assert.throws(()=>decide(before,"report",{...paid,payments:undefined}));
  const result=await run(decide(before,"report",{...paid,spent:0}));
  assert.equal(result.step,"buildGate");
  assert.equal(last(result,"verdict").output.cost,0);
  assert.equal((await report(s)).step,"stopGate");
});

test("stale, duplicate, paused, aborted and explicitly stopped jobs cannot commit twice",async()=>{
  const start=createBusiness();
  const job=await runJob(start);
  const next=commitJob(start,job);
  assert.equal(commitJob(next,job),next);
  assert.equal(decide(next,"stop",{},start.revision),next);
  assert.equal(commitJob(createBusiness(example,true,start.created+1),job).log.length,0);
  const paused=decide(start,"pause");
  assert.equal(statusOf(paused,"chief"),"Paused");
  assert.equal(await run(paused),paused);
  assert.equal(commitJob(paused,job),paused);
  const resumed=decide(paused,"resume");
  assert.equal(commitJob(resumed,job),resumed);
  const one=await run(resumed,{one:true});
  assert.equal(one.step,"research");
  assert.equal(one.log.length,1);
  const halted=decide(one,"stop");
  assert.equal(await run(halted),halted);
  const abort=new AbortController();
  let commits=0;
  await assert.rejects(run(start,{ signal:abort.signal,write:()=>commits++,draft:async()=>{
    abort.abort();
    return "Discard me.";
  }}),{name:"AbortError"});
  assert.equal(commits,0);
  assert.throws(()=>restore('{"version":1,"step":"launchGate"}'));
});

test("independent local checks block unsupported claims, mismatched prices and active HTML",async()=>{
  const risk=await run(createBusiness({...example,offer:"Guaranteed results"}));
  assert.equal(risk.step,"blocked");
  assert.equal(statusOf(risk,"safety"),"Flagged");
  assert.throws(()=>decide(risk,"approveTest"));
  assert.throws(()=>createBusiness({...example,goal:"123 456 7890"}),/contact/);
  const approved=await report(await run(createBusiness()));
  const built=await run(decide(approved,"approveBuild"),{one:true});
  const proto=last(built,"build").output.prototype;
  assert.equal(testPrototype({...proto,price:0},last(built,"offer").output,last(built,"ad").output).passed,false);
  assert.equal(testPrototype({...proto,action:"Pay"},last(built,"offer").output,last(built,"ad").output).passed,false);
  const html=previewHTML({...proto,headline:"<script>hidden</script>",copy:"<form>"});
  assert.doesNotMatch(html,/<script|<form/i);
  assert.match(html,/&lt;script&gt;/);
  assert.match(html,/PRIVATE PROTOTYPE/);
  const flagged=await run(decide(approved,"approveBuild"),{draft:async()=>"Guaranteed results."});
  assert.equal(flagged.step,"blocked");
  assert.throws(()=>decide(flagged,"approveLaunch"));
});

test("mock device model has separate role sessions and passes its outputs through the same approval gates",async()=>{
  const prompts=[];
  let closed=0;
  const api={
    availability:async()=>"available",
    async create({initialPrompts}) {
      return { prompt:async raw=>{
        const context=JSON.parse(raw);
        prompts.push([initialPrompts[0].content,context]);
        return "Draft for " + context.task;
      },destroy(){closed++;}};
    },
  };
  const opts={draft:(input,signal)=>deviceDraft(input,signal,api)};
  let s=await run(createBusiness(),opts);
  assert.equal(s.step,"testGate");
  assert.equal(prompts.length,4);
  assert.equal(prompts[3][1].evidence[0].facts[1][1],"Draft for offer");
  assert.equal(last(s,"research").source,"On-device AI");
  assert.equal(last(s,"safety").source,"Local rules");
  s=await report(s);
  assert.equal(last(s,"verdict").source,"Local rules");
  s=await run(decide(s,"approveBuild"),opts);
  assert.equal(last(s,"test").source,"Local rules");
  s=await run(decide(s,"approveLaunch"),opts);
  assert.equal(s.step,"learn");
  assert.equal(closed,9);
  assert.equal(new Set(prompts.map(([p])=>p)).size,9);
  assert.equal(await modelStatus({}),"unavailable");
  await assert.rejects(deviceDraft({},undefined,{}),/unavailable/);
  await assert.rejects(runJob(createBusiness(),async()=>""),/empty/);
});

test("Researcher finds common phrases, deduplicates observations and preserves note references", async()=>{
  const notes = ["Seasonal orders come late", "Tracking seasonal orders takes hours", "Seasonal orders come late!"].join("\n");
  const s=await run(createBusiness({...example,notes},false));
  assert.equal(s.step,"testGate");
  const research=last(s,"research").output;
  assert.deepEqual(research.themes[0],{phrase:"seasonal orders",notes:[1,2]});
  assert.match(research.question,/seasonal orders/);
  assert.match(last(s,"ad").output.copy,/seasonal orders/);
  assert.equal(last(s,"report"),undefined);
  assert.throws(()=>createBusiness({...example,notes:"8".repeat(10)}),/contact/);
  assert.throws(()=>createBusiness({...example,notes:"x\n".repeat(21)}),/20 short/);
});

test("delivery matches the exact approved version and subsequent repeat evidence has a traceable source",async()=>{
  const approved=await report(await run(createBusiness()));
  const built=await run(decide(approved,"approveBuild"));
  const contract=last(built,"approveBuild").output.contract;
  const proto=last(built,"build").output.prototype;
  assert.equal(contract.version,proto.version);
  assert.equal(testPrototype({...proto,version:"other"},contract,contract).passed,false);
  assert.equal(testPrototype({...proto,steps:["one","mismatch","three"]},contract,contract).passed,false);
  const s=await run(decide(built,"approveLaunch"));
  assert.throws(()=>decide(s,"learn",{lesson:"Follow-up",served:2,returned:3}));
  const learned=decide(s,"learn",{lesson:"Follow-up",served:8,returned:3});
  const next=await run(learned);
  assert.deepEqual(last(next,"plan").from,[learned.log.at(-1).id]);
  assert.match(last(next,"plan").output.facts.at(-1)[1],/3 of 8/);
  assert.equal(thisTest(next,"report"),null);
});
