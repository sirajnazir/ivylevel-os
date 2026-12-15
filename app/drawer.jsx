"use client";

import { useLayoutEffect, useRef } from "react";
import { Icon } from "./icons";

export default function Drawer({ drawer, close, mode }) {
  const dialogRef = useRef(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function trapTab(event) {
    if (event.key !== "Tab") return;

    const controls = [...event.currentTarget.querySelectorAll(
      'button, a[href], input, select, textarea, summary, [tabindex="0"]',
    )].filter((control) => (
      control.tabIndex >= 0 && !control.matches(":disabled") &&
      control.getClientRects().length > 0
    ));
    const first = controls[0];
    const last = controls.at(-1);
    const active = document.activeElement;

    if (event.shiftKey && (active === first || !controls.includes(active))) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && (active === last || !controls.includes(active))) {
      event.preventDefault();
      first?.focus();
    }
  }

  return (
    <dialog
      aria-labelledby="drawer-title"
      aria-modal="true"
      className="drawer"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onKeyDown={trapTab}
      ref={dialogRef}
    >
      <div className="drawer-header">
        <button autoFocus className="button quiet" onClick={close} type="button">
          <Icon name="left" size={17}/> Back
        </button>
        <h2 id="drawer-title">{drawer.title}</h2>
      </div>
      <div className="drawer-mode">{drawer.source || mode}</div>
      <div className="drawer-body">{drawer.content}</div>
    </dialog>
  );
}
