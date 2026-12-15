// The optional gateway is mounted and authenticated by the operator, never by this public app.
// Only approved jobs and status enums cross this boundary. No scenario records or free text.
const route = "/api/plane-1/agents";
const states = new Set(["Ready", "Queued", "Running", "Waiting", "Blocked", "Failed", "Offline", "Idle"]);

export function agentStatus(records, agent, now) {
  const matches = Array.isArray(records) ? records.filter(row => row?.id === agent.id) : [];
  const row = matches.length === 1 && matches[0];
  const at = typeof row?.observedAt === "string" ? Date.parse(row.observedAt) : NaN;
  if (!Number.isFinite(at) || at > now || !states.has(row.state)) return { label: "Unknown" };
  const observed = new Date(at).toISOString();
  if (now - at >= 300000) return { label: "Unknown", observed, previous: row.state };
  const canRun = row.state === "Ready" && row.permittedJob === agent.job && row.authorized === true;
  return { label: row.state, observed, canRun };
}

async function request(path, options) {
  const response = await fetch(path, {
    mode: "same-origin", credentials: "same-origin", redirect: "error", cache: "no-store",
    signal: AbortSignal.timeout(10000), ...options,
  });
  if (!response.ok) throw new Error("Connection unavailable");
  return response;
}

export async function readAgentStatus() {
  const response = await request(route, { method: "GET" });
  const result = await response.json();
  if (!Array.isArray(result.agents)) throw new Error("Status unavailable");
  return result.agents;
}

export async function requestAgentJob(agent, records, requestId) {
  const status = agentStatus(records, agent, Date.now());
  if (!status.canRun) throw new Error("New status required");
  const response = await request(route + "/" + agent.id + "/runs", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotency-Key": requestId },
    body: JSON.stringify({ job: agent.job, observedAt: status.observed }),
  });
  const result = await response.json();
  if (response.status !== 202 || result?.accepted !== true || result.requestId !== requestId) {
    throw new Error("Dispatch unconfirmed");
  }
}
