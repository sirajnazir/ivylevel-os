# IVY-5 · Agent status and launch boundary

The public build and offline preview have no agent connection. The six roles come from [AGENTS.md](AGENTS.md) and the locked ownership decision in [STATE.md](STATE.md). A role assignment says nothing about whether a worker is running. The local checks read the synthetic example, create a timestamped finding in this tab and never invoke a model. They reset when the scenario, decision or capacity changes. The dated snapshot preserves its recorded roles only.

## Optional operator integration

An authenticated, same-origin operator gateway is required for real activity. No such service or credential ships here. The UI adapter is off by default. Build the operator app with `IVYLEVEL_AGENT_GATEWAY=enabled` only when that gateway is mounted. Leave public builds disconnected. No live request uses example identifiers, raw inputs or a user-entered command.

- On opening Agents or requesting a refresh, `GET /api/plane-1/agents` returns an object with an `agents` array. Each row contains a role `id`, a `state`, an ISO UTC `observedAt`, a Boolean `authorized` and a server-approved `permittedJob`.
- Valid states are Ready, Queued, Running, Waiting, Blocked, Failed, Offline and Idle. Only a fresh Ready record with explicit permission for the exact job enables a request. Missing, conflicting, future or invalid evidence displays Unknown. At five minutes the UI treats an observation as stale. Dispatch rechecks freshness immediately before sending.
- After confirmation, `POST /api/plane-1/agents/{id}/runs` carries only the fixed `job` and `observedAt` fields and a random `Idempotency-Key` header. The gateway resolves the operator's approved work independently. Return HTTP 202 with `accepted` true and `requestId` matching that key. Acknowledgement records receipt only. A fresh read is needed after a request, including after an uncertain response.
- The [role definitions](app/agents.jsx) specify the allowed draft tasks. The gateway must enforce the operator session, request origin, per-role job authorization, freshness, one launch per approved work item and idempotency server-side. Never delegate these checks to the browser. No promotion, verification sign-off, merge or release job is allowed.

## Evidence

Run `node --test tests/agent-runtime.test.js` for mocked status and dispatch tests. The browser sweep also checks the default build makes no gateway requests. Neither test establishes that a live agent is connected.
