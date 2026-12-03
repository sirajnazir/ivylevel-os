import ExecutiveOS from "./executive-os";
import state from "../data/os-state.json";

export default function Home() {
  return <ExecutiveOS modes={state} />;
}
