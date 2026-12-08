"use client";

import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Button } from "./primitives";

export function Dialog({
  title,
  trigger,
  children,
  drawer = false,
}: {
  title: string;
  trigger: string;
  children: ReactNode;
  drawer?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  return (
    <>
      <Button onClick={() => dialog.current?.showModal()}>{trigger}</Button>
      <dialog
        ref={dialog}
        className={drawer ? "dialog drawer" : "dialog"}
        aria-labelledby={titleId}
      >
        <h2 id={titleId}>{title}</h2>
        {children}
        <form method="dialog">
          <Button type="submit">Close</Button>
        </form>
      </dialog>
    </>
  );
}

export function Drawer(props: Omit<Parameters<typeof Dialog>[0], "drawer">) {
  return <Dialog {...props} drawer />;
}

export function Tooltip({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const id = useId();
  const [dismissed, setDismissed] = useState(false);
  return (
    <span
      className="tooltip-wrap"
      onPointerEnter={() => setDismissed(false)}
      onFocus={() => setDismissed(false)}
      onKeyDown={(event) => {
        if (event.key === "Escape") setDismissed(true);
      }}
    >
      <Button aria-describedby={id}>{label}</Button>
      <span
        className="tooltip"
        id={id}
        role="tooltip"
        data-dismissed={dismissed}
      >
        {children}
      </span>
    </span>
  );
}

export function Tabs({
  label,
  items,
}: {
  label: string;
  items: readonly [
    { title: string; content: ReactNode },
    ...{ title: string; content: ReactNode }[],
  ];
}) {
  const id = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  function navigate(event: KeyboardEvent, index: number) {
    const targets: Record<string, number> = {
      ArrowRight: (index + 1) % items.length,
      ArrowLeft: (index + items.length - 1) % items.length,
      Home: 0,
      End: items.length - 1,
    };
    const next = targets[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    refs.current[next]?.focus();
  }
  return (
    <>
      <div className="tabs" role="tablist" aria-label={label}>
        {items.map(({ title }, index) => (
          <button
            className="tab"
            key={title}
            ref={(element) => {
              refs.current[index] = element;
            }}
            id={id + "-tab-" + index}
            role="tab"
            aria-selected={index === active}
            aria-controls={id + "-panel-" + index}
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={(event) => navigate(event, index)}
          >
            {title}
          </button>
        ))}
      </div>
      {items.map(({ title, content }, index) => (
        <div
          key={title}
          className="tab-panel"
          role="tabpanel"
          tabIndex={0}
          id={id + "-panel-" + index}
          aria-labelledby={id + "-tab-" + index}
          hidden={active !== index}
        >
          {content}
        </div>
      ))}
    </>
  );
}
