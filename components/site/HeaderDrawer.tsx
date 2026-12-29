"use client";
// The phone menu: a drawer that holds the nav and the CTA when the header row
// is too narrow for them. Opens from the header's menu button, closes on
// Escape, backdrop and its own close button.

import { useEffect, useState } from "react";

export type DrawerItem = { label: string; href: string };

export function HeaderDrawer({
  items,
  cta,
  labels,
  currentPath,
}: {
  items: DrawerItem[];
  cta: DrawerItem;
  labels: { open: string; close: string };
  currentPath: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        className="ss-menu-btn"
        aria-expanded={open}
        aria-controls="ss-drawer"
        aria-label={open ? labels.close : labels.open}
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
          <path d="M2 4h14M2 9h14M2 14h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      <div
        className="ss-drawer"
        id="ss-drawer"
        hidden={!open}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
      >
        <div className="ss-drawer-panel" role="dialog" aria-modal="true" aria-label="Site menu">
          <div className="ss-drawer-top">
            <button className="ss-secondary" onClick={() => setOpen(false)}>
              {labels.close}
            </button>
          </div>
          <nav aria-label="Site menu">
            {items.map((item) => (
              <a
                key={item.href}
                href={item.href}
                aria-current={currentPath === item.href ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </a>
            ))}
            <a href={cta.href} onClick={() => setOpen(false)}>
              {cta.label}
            </a>
          </nav>
        </div>
      </div>
    </>
  );
}
