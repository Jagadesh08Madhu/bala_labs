"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CodeXml,
  SlidersHorizontal,
  Layers,
  BrainCircuit,
  Smartphone,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const ICONS = [
  CodeXml,
  SlidersHorizontal,
  Layers,
  BrainCircuit,
  Smartphone,
  ShieldCheck,
];

function useInView(threshold = 0.2, enabled = true) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold }
    );

    io.observe(el);

    return () => io.disconnect();
  }, [threshold, enabled]);

  return [ref, seen];
}

/* 1 card on mobile/tablet, 3 cards from the lg breakpoint (1024px) up */
function usePerView() {
  const [perView, setPerView] = useState(1);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setPerView(mq.matches ? 3 : 1);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return perView;
}

export default function Audience({ data }) {
  const PATHS = data?.paths || [];
  const APPLY_LINK = data?.ctaLink || "#learning-path";

  const hasContent = Boolean(data && PATHS.length > 0);

  const [ref, seen] = useInView(0.2, hasContent);

  /* slider state */
  const perView = usePerView();
  const [index, setIndex] = useState(0);
  const touchStartX = useRef(null);

  const maxIndex = Math.max(0, PATHS.length - perView);
  const canSlide = maxIndex > 0;

  // keep index valid when screen size / CMS data changes
  useEffect(() => {
    setIndex((i) => Math.min(i, maxIndex));
  }, [maxIndex]);

  const prev = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);
  const next = useCallback(
    () => setIndex((i) => Math.min(maxIndex, i + 1)),
    [maxIndex]
  );

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(diff) < 50) return;
    diff < 0 ? next() : prev();
  };
  const onKeyDown = (e) => {
    if (e.key === "ArrowLeft") prev();
    if (e.key === "ArrowRight") next();
  };

  if (!hasContent) return null;

  const arrowBtn =
    "flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur transition hover:bg-white hover:text-primary disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-white/10 disabled:hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

  return (
    <section
      id="who-is-this-for"
      ref={ref}
      className={`relative isolate overflow-hidden bg-gradient-to-br from-primary via-primary to-primary-dark text-white ${
        seen ? "is-inview" : ""
      }`}
    >
      {/* backdrop */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="bl-float absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-primary-light/50 blur-[120px]" />
        <div
          className="bl-float absolute -bottom-52 -left-40 h-[34rem] w-[34rem] rounded-full bg-black/30 blur-[130px]"
          style={{ animationDelay: "-8s" }}
        />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage:
              "radial-gradient(ellipse at 50% 30%, black 10%, transparent 70%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at 50% 30%, black 10%, transparent 70%)",
          }}
        />
        <span
          className="font-outfit absolute -bottom-16 right-4 select-none text-[16rem] font-bold leading-none text-white/[0.05] sm:text-[24rem]"
          aria-hidden="true"
        >
          {"</>"}
        </span>
      </div>

      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
        {/* heading + arrows */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div
              className="bl-in-up font-figtree inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm font-medium backdrop-blur"
              style={{ "--d": "0s" }}
            >
              <span className="h-2 w-2 rounded-full bg-white" />
              {data?.badgeText}
            </div>
            <h2
              className="bl-in-up font-outfit mt-6 text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl"
              style={{ "--d": "0.12s" }}
            >
              {data?.heading}
            </h2>
          </div>

          {canSlide && (
            <div
              className="bl-in-up hidden items-center gap-3 lg:flex"
              style={{ "--d": "0.3s" }}
            >
              <button
                type="button"
                onClick={prev}
                disabled={index === 0}
                aria-label="Previous"
                className={arrowBtn}
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={next}
                disabled={index === maxIndex}
                aria-label="Next"
                className={arrowBtn}
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* slider */}
        <div
          className="mt-16 lg:mt-20"
          role="region"
          aria-roledescription="carousel"
          aria-label={data?.heading || "Who is this for"}
          tabIndex={0}
          onKeyDown={onKeyDown}
        >
          {/* -mx-3 + px-3 on slides = gap between cards; py gives hover room */}
          <div
            className="-mx-3 overflow-hidden px-0 py-3"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{
                transform: `translateX(-${index * (100 / perView)}%)`,
              }}
            >
              {PATHS.map((p, i) => {
                const Icon = ICONS[i % ICONS.length];
                return (
                  <div
                    key={p._key || i}
                    className="shrink-0 grow-0 px-3"
                    style={{ flexBasis: `${100 / perView}%` }}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`${i + 1} of ${PATHS.length}`}
                  >
                    <article
                      className="bl-in-up group h-full rounded-3xl border border-white/20 bg-white/10 p-7 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:bg-white/15 sm:p-8"
                      style={{ "--d": `${0.3 + Math.min(i, 2) * 0.25}s` }}
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-primary transition group-hover:scale-105">
                          <Icon
                            className="h-5 w-5"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        </span>
                        <p className="font-figtree text-sm font-semibold text-white/85">
                          {p.who}
                        </p>
                      </div>
                      <h3 className="font-outfit mt-7 text-2xl font-semibold leading-snug sm:text-[1.7rem]">
                        {p.question}
                      </h3>
                      <p className="font-figtree mt-4 text-base leading-relaxed text-white/75">
                        {p.text}
                      </p>
                    </article>
                  </div>
                );
              })}
            </div>
          </div>

          {/* mobile arrows + dots */}
          {canSlide && (
            <div className="mt-8 flex items-center justify-between lg:justify-center">
              <button
                type="button"
                onClick={prev}
                disabled={index === 0}
                aria-label="Previous"
                className={`${arrowBtn} lg:hidden`}
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-2">
                {Array.from({ length: maxIndex + 1 }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Go to slide ${i + 1}`}
                    aria-current={i === index}
                    className={`h-2.5 rounded-full transition-all duration-300 ${
                      i === index
                        ? "w-8 bg-white"
                        : "w-2.5 bg-white/35 hover:bg-white/60"
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={next}
                disabled={index === maxIndex}
                aria-label="Next"
                className={`${arrowBtn} lg:hidden`}
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* CTA */}
        <div className="bl-in-up mt-14" style={{ "--d": "1.2s" }}>
          <a
            href={APPLY_LINK}
            className="font-outfit group inline-flex items-center gap-3 rounded-full bg-white px-8 py-4 text-base font-semibold text-primary-dark shadow-[0_14px_40px_-12px_rgba(0,0,0,0.6)] transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            {data?.ctaText || "Find Your Learning Path"}
            <svg
              className="h-5 w-5 transition-transform group-hover:translate-x-1"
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
        </div>
      </div>
    </section>
  );
}
