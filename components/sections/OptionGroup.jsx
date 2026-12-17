"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Animated dropdown. The options panel is rendered in a portal with fixed
 * positioning, so it is never clipped by a parent's overflow-hidden, and it
 * flips upward automatically when there isn't enough room below.
 */
export default function OptionGroup({ legend, options, value, onChange, error }) {
  const uid = useId();
  const labelId = `${uid}-label`;
  const listId = `${uid}-list`;
  const btnRef = useRef(null);
  const panelRef = useRef(null);

  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState({ left: 0, width: 0, top: 0, maxH: 288, up: false });

  const selectedIndex = options.indexOf(value);
  const ROW = 50; // approx. height of one option row

  useEffect(() => setMounted(true), []);

  const place = () => {
    const r = btnRef.current?.getBoundingClientRect();
    if (!r) return;
    const gap = 8;
    const margin = 12;
    const need = Math.min(options.length * ROW + 16, 288);
    const below = window.innerHeight - r.bottom - margin - gap;
    const above = r.top - margin - gap;
    const up = below < need && above > below;
    const room = up ? above : below;
    setPos({
      left: r.left,
      width: r.width,
      top: up ? undefined : r.bottom + gap,
      bottom: up ? window.innerHeight - r.top + gap : undefined,
      maxH: Math.max(120, Math.min(288, room)),
      up,
    });
  };

  // keep the panel attached to the trigger while open
  useEffect(() => {
    if (!open) return;
    const update = () => place();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // close when clicking outside (trigger or panel)
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (btnRef.current?.contains(e.target)) return;
      if (panelRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown, { passive: true });
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
    };
  }, [open]);

  const openMenu = () => {
    place();
    setActive(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  };

  const choose = (o) => {
    onChange(o);
    setOpen(false);
    btnRef.current?.focus();
  };

  const onKeyDown = (e) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!open) openMenu();
        else setActive((a) => (a + 1) % options.length);
        break;
      case "ArrowUp":
        e.preventDefault();
        if (!open) openMenu();
        else setActive((a) => (a - 1 + options.length) % options.length);
        break;
      case "Home":
        if (open) { e.preventDefault(); setActive(0); }
        break;
      case "End":
        if (open) { e.preventDefault(); setActive(options.length - 1); }
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (!open) openMenu();
        else choose(options[active]);
        break;
      case "Escape":
        if (open) { e.preventDefault(); setOpen(false); }
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  };

  // keep the highlighted option visible when using the keyboard
  useEffect(() => {
    if (!open) return;
    panelRef.current
      ?.querySelector(`[data-i="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const panel = (
    <div
      ref={panelRef}
      aria-hidden={!open}
      className={`fixed z-[70] transition-all duration-300 ease-[cubic-bezier(.2,.8,.2,1)] ${
        pos.up ? "origin-bottom" : "origin-top"
      } ${
        open
          ? "translate-y-0 scale-100 opacity-100"
          : `pointer-events-none scale-[0.97] opacity-0 ${
              pos.up ? "translate-y-2" : "-translate-y-2"
            }`
      }`}
      style={{
        left: pos.left,
        width: pos.width,
        top: pos.top,
        bottom: pos.bottom,
      }}
    >
      <ul
        id={listId}
        role="listbox"
        aria-labelledby={labelId}
        className="overflow-y-auto overscroll-contain rounded-2xl border border-neutral-200 bg-white p-2 shadow-[0_30px_60px_-20px_rgba(143,16,24,0.45)]"
        style={{ maxHeight: pos.maxH }}
      >
        {options.map((o, i) => {
          const selected = value === o;
          const highlighted = open && active === i;
          return (
            <li
              key={o}
              data-i={i}
              role="option"
              aria-selected={selected}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(o)}
              className={`font-figtree flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-[0.97rem] transition-all duration-300 ${
                open ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0"
              } ${
                selected
                  ? "bg-primary/10 font-semibold text-primary-dark"
                  : highlighted
                  ? "bg-primary/5 text-neutral-900"
                  : "text-neutral-700"
              }`}
              style={{ transitionDelay: open ? `${60 + i * 45}ms` : "0ms" }}
            >
              <span className="flex items-center gap-3">
                <span
                  className={`h-2 w-2 shrink-0 rounded-full transition-all duration-300 ${
                    selected
                      ? "scale-125 bg-primary"
                      : highlighted
                      ? "bg-primary/60"
                      : "bg-neutral-300"
                  }`}
                />
                {o}
              </span>
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-white transition-all duration-300 ${
                  selected ? "scale-100 opacity-100" : "scale-50 opacity-0"
                }`}
                aria-hidden="true"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <div className="relative">
      <span id={labelId} className="font-outfit text-sm font-semibold text-neutral-800">
        {legend}
      </span>

      <button
        ref={btnRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={labelId}
        aria-invalid={!!error}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
        onKeyUp={(e) => e.key === " " && e.preventDefault()}
        className={`font-figtree mt-2 flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left text-base outline-none transition duration-300 ${
          open
            ? "border-primary bg-white ring-4 ring-primary/15"
            : error
            ? "border-primary bg-neutral-50 ring-4 ring-primary/10"
            : "border-neutral-200 bg-neutral-50 hover:border-primary/50 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15"
        }`}
      >
        <span className={value ? "text-neutral-900" : "text-neutral-400"}>
          {value || "Select an option"}
        </span>
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
            open ? "rotate-180 bg-primary text-white" : "bg-primary/10 text-primary"
          }`}
          aria-hidden="true"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </button>

      {error && <p className="font-figtree mt-1.5 text-sm text-primary">{error}</p>}

      {mounted && createPortal(panel, document.body)}
    </div>
  );
}