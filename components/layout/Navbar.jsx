"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

/* label -> id of the section it scrolls to */
const LINKS = [
  { label: "Reviews", id: "results" },
  { label: "Curriculum", id: "journey" },
  { label: "Mentorship", id: "mentorship" },
  { label: "Pricing", id: "pricing" },
  { label: "FAQs", id: "faq" },
];

const OFFSET = 72; // navbar height, so headings aren't hidden under it

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");

  /* shadow after scrolling + highlight the section currently in view */
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setScrolled(window.scrollY > 12);
      let current = "";
      for (const l of LINKS) {
        const el = document.getElementById(l.id);
        if (el && el.getBoundingClientRect().top <= OFFSET + 120) current = l.id;
      }
      // once we reach the apply form / footer, nothing in the menu is active
      const apply = document.getElementById("apply");
      if (apply && apply.getBoundingClientRect().top <= OFFSET + 120) current = "";
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  /* close the mobile menu with Esc or when the screen becomes large */
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onResize = () => window.innerWidth >= 1024 && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const goTo = (id) => (e) => {
    e.preventDefault();
    setOpen(false);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior = reduce ? "auto" : "smooth";
    if (id === "home") {
      window.scrollTo({ top: 0, behavior });
      history.replaceState(null, "", window.location.pathname);
      return;
    }
    const el = document.getElementById(id);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - OFFSET + 1;
    window.scrollTo({ top: y, behavior });
    history.replaceState(null, "", `#${id}`);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${
        scrolled || open
          ? "border-neutral-200/70 bg-white/85 shadow-[0_10px_40px_-20px_rgba(143,16,24,0.35)] backdrop-blur-xl"
          : "border-transparent bg-white/50 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-[4.5rem] sm:px-8">
        {/* logo */}
        <a
          href="#home"
          onClick={goTo("home")}
          className="flex items-center gap-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          aria-label="Bala Labs – back to top"
        >
          <Image
            src="/logo.png"
            alt=""
            width={40}
            height={44}
            priority
            className="h-9 w-auto sm:h-10"
          />
          <span className="font-outfit text-lg font-bold tracking-wide text-neutral-900 sm:text-xl">
            Bala <span className="text-primary">Labs</span>
          </span>
        </a>

        {/* desktop links */}
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {LINKS.map((l) => {
              const isActive = active === l.id;
              return (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    onClick={goTo(l.id)}
                    aria-current={isActive ? "true" : undefined}
                    className={`font-outfit group relative rounded-full px-4 py-2 text-[0.95rem] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
                      isActive
                        ? "text-primary"
                        : "text-neutral-700 hover:text-primary"
                    }`}
                  >
                    {l.label}
                    <span
                      className={`absolute bottom-0.5 left-4 right-4 h-0.5 origin-left rounded-full bg-primary transition-transform duration-300 ${
                        isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                      }`}
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* right side: Apply Now (+ hamburger on mobile) */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <a
            href="#application-form"
            onClick={goTo("application-form")}
            className="font-outfit group inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white shadow-[0_10px_28px_-10px_rgba(181,18,27,0.8)] transition hover:-translate-y-0.5 hover:bg-primary-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:px-5 sm:text-[0.95rem]"
          >
            Apply Now
            <svg
              className="hidden h-4 w-4 transition-transform group-hover:translate-x-0.5 sm:block"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 transition hover:border-primary hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:hidden"
          >
            <span className="relative block h-3.5 w-5" aria-hidden="true">
              <span className={`absolute left-0 h-0.5 w-5 rounded-full bg-current transition-all duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 top-1.5 h-0.5 w-5 rounded-full bg-current transition-all duration-300 ${open ? "scale-x-0 opacity-0" : ""}`} />
              <span className={`absolute left-0 h-0.5 w-5 rounded-full bg-current transition-all duration-300 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </div>
      </div>

      {/* mobile menu (smooth height animation) */}
      <div
        id="mobile-menu"
        className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] lg:hidden ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <nav aria-label="Mobile" className="px-4 pb-6 pt-2 sm:px-8">
            <ul className="space-y-1">
              {LINKS.map((l, i) => {
                const isActive = active === l.id;
                return (
                  <li
                    key={l.id}
                    className={`transition-all duration-500 ${
                      open ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"
                    }`}
                    style={{ transitionDelay: open ? `${100 + i * 60}ms` : "0ms" }}
                  >
                    <a
                      href={`#${l.id}`}
                      onClick={goTo(l.id)}
                      tabIndex={open ? 0 : -1}
                      className={`font-outfit flex items-center justify-between rounded-2xl px-4 py-3.5 text-lg font-medium transition ${
                        isActive
                          ? "bg-primary/10 text-primary"
                          : "text-neutral-800 hover:bg-primary/5 hover:text-primary"
                      }`}
                    >
                      {l.label}
                      <svg
                        className="h-5 w-5 opacity-60"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}