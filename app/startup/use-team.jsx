"use client";

import { useEffect, useRef, useState } from "react";
import { coordinate, createBusiness, decide, restore } from "./coordinator.js";
import { deviceDraft, modelStatus, prepareDevice } from "./device.js";

const key = "startup-os.business.v1";
const afterStep = () => new Promise(resolve => setTimeout(resolve, 0));

export default function useTeam() {
  const [state,setState] = useState(() => createBusiness());
  const current = useRef(state);
  const lock = useRef(null);
  const [active,setActive] = useState(null);
  const [message,setMessage] = useState("");
  const [storage,setStorage] = useState("Loading");
  const [model,setModel] = useState("unavailable");
  const [ai,setAI] = useState(false);
  const [ready,setReady] = useState(false);

  function save(next) {
    if (current.current === next) return;
    current.current = next;
    setState(next);
    try {
      localStorage.setItem(key,JSON.stringify(next));
      setStorage("Saved in this browser");
    } catch { setStorage("This tab only"); }
  }

  useEffect(() => {
    let mounted = true;
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        current.current = restore(raw);
        setState(current.current);
        setStorage("Saved in this browser");
      } else setStorage("Local to this browser");
    } catch { setStorage("This tab only"); }
    setReady(true);
    modelStatus().then(status => { if (mounted) setModel(status); });
    const sync = event => {
      if (event.key !== key || !event.newValue) return;
      try {
        const other = restore(event.newValue);
        lock.current?.abort();
        current.current = other;
        setState(other);
        setMessage("The plan changed in another tab. Review it before continuing.");
      } catch { setMessage("A saved update could not be loaded."); }
    };
    window.addEventListener("storage",sync);
    return () => {
      mounted = false;
      lock.current?.abort();
      window.removeEventListener("storage",sync);
    };
  },[]);

  async function run(one = false) {
    if (lock.current || !ready || current.current.paused) return;
    const controller = new AbortController();
    lock.current = controller;
    setMessage("");
    try {
      await coordinate({ read:()=>current.current, write:save, draft:ai ? deviceDraft : null, signal:controller.signal,
        onStart:setActive, one, afterStep });
    } catch (error) {
      if (!controller.signal.aborted) setMessage(ai
        ? "Device drafting stopped. Your last completed step is saved. Retry or select local tools in Settings."
        : error.message);
    } finally {
      if (lock.current === controller) {
        lock.current = null;
        setActive(null);
      }
    }
  }

  function command(action, payload, base = state) {
    if (base !== current.current) throw Error("The plan changed. Please reopen the current decision.");
    if (action === "pause") lock.current?.abort();
    else if (lock.current) throw Error("Pause the team before changing the plan.");
    const next = decide(base,action,payload,base.revision);
    save(next);
    setMessage("");
  }

  function changeBusiness(profile, sample = false) {
    if (lock.current) throw Error("Pause the team before starting over.");
    setMessage("");
    save(createBusiness(profile,sample));
  }

  async function selectModel(enabled) {
    if (enabled && model !== "available") {
      await prepareDevice();
      const status=await modelStatus();
      setModel(status);
      if (status !== "available") throw Error("Device model unavailable.");
    }
    setAI(enabled);
    setMessage("");
  }

  return { state,active,run,command,changeBusiness,storage,model,ai,selectModel,message,ready };
}
