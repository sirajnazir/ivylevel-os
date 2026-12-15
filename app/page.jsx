import ExecutiveOS from "./executive-os";
import state from "../data/os-state.json";

export default function Home() {
  // A separate authenticated operator gateway can be mounted on this origin.
  const gatewayEnabled = typeof process !== "undefined" && process.env.IVYLEVEL_AGENT_GATEWAY === "enabled";
  return <ExecutiveOS modes={state} gatewayEnabled={gatewayEnabled} />;
}
