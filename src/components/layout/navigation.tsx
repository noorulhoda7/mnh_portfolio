"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { primaryNav, sections } from "@/config/routes";

const additional = Object.entries(sections).filter(
  ([slug]) =>
    slug !== "recruiter" && !primaryNav.some(({ href }) => href === "/" + slug),
);

const groups = ["Profile", "Ideas", "Contact", "Site"] as const;

export function Navigation() {
  const pathname = usePathname();
  const details = useRef<HTMLDetailsElement>(null);

  function closeMenu(returnFocus: boolean) {
    if (!details.current?.open) return;
    details.current.open = false;
    if (returnFocus) details.current.querySelector("summary")?.focus();
  }

  function routeLink(href: string, children: ReactNode, fromMenu = false) {
    return (
      <Link
        key={href}
        href={href}
        prefetch={false}
        onClick={fromMenu ? () => closeMenu(true) : undefined}
        aria-current={
          pathname === href
            ? "page"
            : href !== "/" && pathname.startsWith(href + "/")
              ? "location"
              : undefined
        }
      >
        {children}
      </Link>
    );
  }

  return (
    <div className="site-navigation">
      <nav className="primary-navigation" aria-label="Primary">
        {primaryNav.map(({ href, label }) => routeLink(href, label))}
      </nav>
      <details
        className="navigation-disclosure"
        ref={details}
        onKeyDown={(event) => {
          if (event.key === "Escape" && details.current?.open) {
            event.preventDefault();
            closeMenu(true);
          }
        }}
        onBlur={(event) => {
          if (
            event.relatedTarget &&
            !event.currentTarget.contains(event.relatedTarget)
          )
            closeMenu(false);
        }}
      >
        <summary>
          <span className="desktop-menu-label">
            More <ChevronDown size={15} aria-hidden="true" />
          </span>
          <span className="mobile-menu-label">
            <Menu size={18} aria-hidden="true" /> Menu
          </span>
        </summary>
        <div className="navigation-panel">
          <nav aria-label="Primary mobile" className="menu-primary">
            {primaryNav.map(({ href, label }) => routeLink(href, label, true))}
            {routeLink("/recruiter", "Recruiter information", true)}
          </nav>
          <nav aria-label="More destinations" className="menu-groups">
            {groups.map((group) => (
              <div key={group}>
                <p>{group}</p>
                {additional
                  .filter(([, section]) => section.group === group)
                  .map(([slug, section]) =>
                    routeLink(
                      "/" + slug,
                      <>
                        {section.title}
                        {"pending" in section && <small>Planned</small>}
                      </>,
                      true,
                    ),
                  )}
              </div>
            ))}
          </nav>
        </div>
      </details>
      <div className="header-recruiter">
        {routeLink("/recruiter", "Recruiter")}
      </div>
    </div>
  );
}
