import test from "node:test";
import assert from "node:assert/strict";
import { agentStatus, readAgentStatus, requestAgentJob } from "../app/agent-runtime.js";

const agent = { id: "gemini", job: "draft-eval-contract" };
const ready = {
  id: "gemini", state: "Ready", observedAt: new Date().toISOString(),
  authorized: true, permittedJob: agent.job,
};
const now = Date.parse(ready.observedAt);

test("Unknown, ambiguous, future, stale or unapproved activity never enables an agent", () => {
  for (const records of [null, {}, [], [null], [ready,ready], [{...ready,id:"other"}],
    [{...ready, observedAt: "invalid"}], [{...ready,state:"Approved"}]]) {
    assert.deepEqual(agentStatus(records, agent, now), { label: "Unknown" });
  }
  assert.deepEqual(agentStatus([ready], agent, now - 1), {label:"Unknown"});
  const stale = agentStatus([ready], agent, now + 300000);
  assert.equal(stale.previous, "Ready");
  assert.equal(stale.label, "Unknown");
  assert.ok(!stale.canRun);
  for (const delta of [{authorized:false},{permittedJob:'release'}, {state:'Running'}, {state:'Failed'}]) {
    assert.equal(agentStatus([{...ready,...delta}], agent, now).canRun, false);
  }
  assert.ok(agentStatus([ready], agent, now + 1000).canRun);
});

test("Only the allowed draft job is requested, with matching acknowledgement and no scenario data", async t => {
  const calls = [];
  const mock = t.mock.method(globalThis, 'fetch', async (path, options) => {
    calls.push({path, options});
    return options.method === 'GET' ? Response.json({agents:[ready]}) :
      Response.json({accepted:true, requestId:'local-test'}, {status:202});
  });
  await assert.rejects(requestAgentJob(agent, [], 'no-job'));
  assert.equal(calls.length, 0);
  const feed = await readAgentStatus();
  await requestAgentJob(agent, feed, 'local-test');
  assert.equal(calls.length, 2);
  assert.equal(calls[1].path, '/api/plane-1/agents/gemini/runs');
  assert.equal(calls[1].options.method, 'POST');
  assert.equal(calls[1].options.headers['Idempotency-Key'], 'local-test');
  assert.equal(calls[1].options.redirect, 'error');
  assert.equal(calls[1].options.mode, 'same-origin');
  assert.deepEqual(JSON.parse(calls[1].options.body), {job:agent.job, observedAt:ready.observedAt});
  await assert.rejects(requestAgentJob(agent, feed, 'wrong-id'));
  mock.mock.mockImplementation(async () => Response.json({}, {status:403}));
  await assert.rejects(readAgentStatus());
  await assert.rejects(requestAgentJob(agent, feed, 'denied'));
});
