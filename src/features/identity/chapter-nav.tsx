"use client";

import { useEffect, useState } from "react";

type Entry = { id: string; title: string };

export function ChapterNav({ chapters }: { chapters: readonly Entry[] }) {
  const [active, setActive] = useState("");

  useEffect(() => {
    const targets = chapters.flatMap(({ id }) => {
      const target = document.getElementById(id);
      return target ? [target] : [];
    });
    let frame = 0;

    function update() {
      frame = 0;
      const readingLine = Math.max(115, window.innerHeight * 0.3);
      const current = targets.findLast(
        (target) => target.getBoundingClientRect().top <= readingLine,
      );
      setActive(current?.id ?? "");
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", schedule);
    };
  }, [chapters]);

  return (
    <nav className="chapter-nav" aria-label="Journey chapters">
      <p className="eyebrow">On this page</p>
      <ol>
        {chapters.map(({ id, title }, index) => (
          <li key={id}>
            <a
              href={"#" + id}
              aria-current={active === id ? "location" : undefined}
            >
              <span aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              {title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
