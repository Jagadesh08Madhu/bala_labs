"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";




export default function Hero({ data }) {

  const VIDEO_EMBED_URL = data?.videoEmbedUrl || "";
  const VIDEO_POSTER = data?.videoPoster || "";
  const APPLY_LINK = data?.ctaLink || "#application-form";
  const HEADLINE = data?.headline || "";
  const HIGHLIGHTS = data?.highlights || [];

  const YOUTUBE_ID =
    VIDEO_EMBED_URL.match(
      /(?:youtube\.com\/(?:embed\/|watch\?v=|shorts\/)|youtu\.be\/)([\w-]{11})/
    )?.[1] || "";

  const PREVIEW_DURATION = 10;

  const FULL_VIDEO_URL = YOUTUBE_ID
    ? `https://www.youtube.com/embed/${YOUTUBE_ID}?autoplay=1&mute=0&controls=1&playsinline=1&rel=0`
    : VIDEO_EMBED_URL;

  // intro -> exit -> done
  const [phase, setPhase] = useState("intro");
  const [playing, setPlaying] = useState(false);
  const previewRef = useRef(null);
  const playerRef = useRef(null);
  const [previewReady, setPreviewReady] = useState(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("bl-intro") === "1";
    } catch { }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduce) {
      setPhase("done");
      return;
    }
    const t1 = setTimeout(() => setPhase("exit"), 2000);
    const t2 = setTimeout(() => {
      setPhase("done");
      try {
        sessionStorage.setItem("bl-intro", "1");
      } catch { }
    }, 3100);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = phase === "done" ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [phase]);

  useEffect(() => {
    if (!YOUTUBE_ID || playing || phase !== "done") return;

    const container = previewRef.current;
    if (!container) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    let player;
    let interval;
    let loader;
    let observer;
    let ro;
    let disposed = false;
    let isVisible = false;
    let isReady = false;

    setPreviewReady(false);

    const createPlayer = () => {
      if (disposed || player) return;

      const mount = document.createElement("div");
      const width = Math.round(container.clientWidth);
      const height = Math.round(container.clientHeight);

      if (!width || !height) return;

      mount.style.width = `${width}px`;
      mount.style.height = `${height}px`;

      container.appendChild(mount);

      player = new window.YT.Player(mount, {
        width: width,
        height: height,
        videoId: YOUTUBE_ID,

          playerVars: {
            autoplay: 0,
            controls: 0,
            playsinline: 1,
            rel: 0,
            disablekb: 1,
            origin: window.location.origin,
          },

          events: {
            onReady: (event) => {
              if (disposed) return;

              // force the iframe to fill the video box (and keep it in sync)
              const iframe = event.target.getIframe();

              const fit = () => {
                const width = Math.round(container.clientWidth);
                const height = Math.round(container.clientHeight);

                if (!width || !height) return;

                event.target.setSize(width, height);

                Object.assign(iframe.style, {
                  position: "absolute",
                  top: "0",
                  left: "0",
                  width: `${width}px`,
                  height: `${height}px`,
                  maxWidth: "none",
                  maxHeight: "none",
                  border: "0",
                  display: "block",
                });
              };

              fit();

              ro = new ResizeObserver(fit);
              ro.observe(container);

              isReady = true;
              playerRef.current = event.target;

              event.target.mute();

              if (isVisible) {
                event.target.playVideo();
              }

              interval = setInterval(() => {
                if (!isVisible || !isReady) return;

                const currentTime =
                  event.target.getCurrentTime();

                if (currentTime >= PREVIEW_DURATION) {
                  event.target.seekTo(0, true);
                }
              }, 250);
            },

            onStateChange: (event) => {
              if (disposed) return;

              if (event.data === window.YT.PlayerState.PLAYING) {
                setPreviewReady(true);
              }

              if (event.data === window.YT.PlayerState.ENDED) {
                event.target.seekTo(0, true);

                if (isVisible) {
                  event.target.playVideo();
                }
              }
            },

            onError: () => {
              if (!disposed) setPreviewReady(false);
            },
          },
        });
      };

      // Pause preview when scrolling away
      observer = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;

          if (!player || !isReady) return;

          if (isVisible) {
            player.mute();
            player.playVideo();
          } else {
            player.pauseVideo();
          }
        },
        { threshold: 0.5 }
      );

      observer.observe(container);

      // Load YouTube API only once
      if (window.YT?.Player) {
        createPlayer();
      } else {
        if (!document.getElementById("youtube-iframe-api")) {
          const script = document.createElement("script");

          script.id = "youtube-iframe-api";
          script.src = "https://www.youtube.com/iframe_api";
          script.async = true;

          document.head.appendChild(script);
        }

        loader = setInterval(() => {
          if (window.YT?.Player) {
            clearInterval(loader);
            createPlayer();
          }
        }, 200);
      }

      return () => {
        disposed = true;

        clearInterval(interval);
        clearInterval(loader);
        ro?.disconnect();
        observer?.disconnect();
        player?.destroy();

        playerRef.current = null;
        container.replaceChildren();
      };
    }, [YOUTUBE_ID, playing, phase, PREVIEW_DURATION]);

  const ready = phase !== "intro";
  const exiting = phase === "exit" || phase === "done";

  return (
    <>
      {/* ---------- Opening animation ---------- */}
      {phase !== "done" && (
        <div className="fixed inset-0 z-[100]" aria-hidden="true">
          <div
            className={`absolute inset-0 bg-primary transition-transform duration-[900ms] ease-[cubic-bezier(.7,0,.2,1)] delay-150 ${exiting ? "-translate-y-full" : "translate-y-0"
              }`}
          />
          <div
            className={`absolute inset-0 flex flex-col items-center justify-center bg-white transition-transform duration-[900ms] ease-[cubic-bezier(.7,0,.2,1)] ${exiting ? "-translate-y-full" : "translate-y-0"
              }`}
          >
            <div className="bl-logo">
              <Image
                src="/logo.png"
                alt=""
                width={120}
                height={130}
                priority
                className="h-28 w-auto sm:h-32"
              />
            </div>
            <div className="mt-8 h-[3px] w-40 overflow-hidden rounded-full bg-primary/15">
              <div className="bl-line h-full w-full origin-left bg-primary" />
            </div>
            <p className="font-outfit mt-5 text-sm tracking-wide text-primary-dark/70">
              Bala Labs
            </p>
          </div>
        </div>
      )}

      {/* ---------- Hero ---------- */}
      <section
        id="home"
        className={`relative isolate overflow-hidden bg-white text-neutral-900 ${ready ? "is-ready" : ""
          }`}
      >
        {/* backdrop: soft red washes + dot grid */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="bl-float absolute -left-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-primary/15 blur-[110px]" />
          <div
            className="bl-float absolute -bottom-48 right-[-8rem] h-[32rem] w-[32rem] rounded-full bg-primary-light/15 blur-[120px]"
            style={{ animationDelay: "-7s" }}
          />
          <div
            className="absolute inset-0 opacity-[0.5]"
            style={{
              backgroundImage:
                "radial-gradient(rgba(181,18,27,0.22) 1px, transparent 1px)",
              backgroundSize: "26px 26px",
              maskImage:
                "radial-gradient(ellipse at 70% 40%, black 0%, transparent 65%)",
              WebkitMaskImage:
                "radial-gradient(ellipse at 70% 40%, black 0%, transparent 65%)",
            }}
          />
        </div>

        <div className="mx-auto grid max-w-[1800px] items-center gap-14 px-5 pb-20 pt-32 sm:px-8 lg:min-h-[100svh] lg:grid-cols-[1.08fr_1fr] lg:gap-12 lg:pb-16 lg:pt-28">
          {/* ===== Left: copy ===== */}
          <div className="order-2 lg:order-1">
            <div
              className="bl-reveal font-figtree relative inline-flex items-center gap-2 overflow-hidden rounded-full border border-primary/20 bg-gradient-to-r from-white/80 via-primary/5 to-white/80 px-4 py-1.5 text-sm font-medium text-primary-dark shadow-sm backdrop-blur"
              style={{ "--d": "0.1s" }}
            >
              {/* sliding glass shine */}
              <span aria-hidden="true" className="bl-glass-slide pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
              <span aria-hidden="true" className="bl-glass-slide pointer-events-none absolute inset-y-0 -left-1/2 w-1/4 bg-gradient-to-r from-transparent via-white to-transparent" style={{ animationDelay: "0.12s" }} />

              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              <span className="relative">{data?.badgeText}</span>
            </div>

            <h1 className="font-outfit mt-6 text-3xl font-semibold leading-[1.1] tracking-tight text-neutral-900 sm:text-5xl xl:text-[3.5rem]">
              {HEADLINE.split(" ").map((word, i) => (
                <span
                  key={i}
                  className="mr-[0.25em] inline-block overflow-hidden pb-[0.12em] align-top"
                >
                  <span
                    className="bl-word-inner"
                    style={{ "--d": `${0.25 + i * 0.08}s` }}
                  >
                    {word}
                  </span>
                </span>
              ))}
            </h1>

            <p
              className="bl-reveal font-outfit mt-6 max-w-xl text-lg font-medium text-primary-dark sm:text-xl"
              style={{ "--d": "0.95s" }}
            >
              {data?.subheadline}
            </p>

            <p
              className="bl-reveal font-figtree mt-4 max-w-xl text-base leading-relaxed text-neutral-600"
              style={{ "--d": "1.1s" }}
            >
              {data?.description}
            </p>

            <ul
              className="bl-reveal mt-8 grid max-w-xl grid-cols-2 gap-y-5 sm:grid-cols-4"
              style={{ "--d": "1.25s" }}
            >
              {HIGHLIGHTS.map((h) => (
                <li key={h.top} className="border-l-2 border-primary/40 pl-3.5">
                  <p className="font-outfit text-lg font-semibold leading-tight text-neutral-900">
                    {h.top}
                  </p>
                  <p className="font-figtree text-sm text-neutral-500">
                    {h.bottom}
                  </p>
                </li>
              ))}
            </ul>

            <div
              className="bl-reveal mt-9 flex flex-col items-start gap-4"
              style={{ "--d": "1.4s" }}
            >
              <a
                href={APPLY_LINK}
                className="font-outfit group inline-flex items-center gap-3 rounded-full bg-primary px-8 py-4 text-base font-semibold text-white shadow-[0_14px_34px_-10px_rgba(181,18,27,0.7)] transition hover:-translate-y-0.5 hover:bg-primary-dark hover:shadow-[0_18px_40px_-10px_rgba(143,16,24,0.8)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              >
                {data?.ctaText}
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
              <p className="font-figtree text-sm text-neutral-500">
                {data?.companyTagline}
              </p>
            </div>
          </div>

          {/* ===== Right: video ===== */}
          <div className="bl-reveal order-1 lg:order-2" style={{ "--d": "1.2s" }}>
            <h2 className="font-outfit text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl">
              {data?.videoHeading}
            </h2>
            <p className="font-outfit mt-1.5 text-lg text-primary">
              {data?.videoSubheading}
            </p>

            <div className="relative mt-7">
              {/* offset red block behind the card */}
              <div className="absolute -bottom-4 -right-4 h-full w-full rounded-[1.75rem] bg-gradient-to-br from-primary-light to-primary-dark opacity-90" />
              <div className="absolute -left-3 -top-3 h-24 w-24 rounded-full bg-primary/15 blur-2xl" />

              <div className="relative rounded-[1.75rem] border border-neutral-200 bg-white p-2.5 shadow-[0_30px_70px_-25px_rgba(143,16,24,0.45)]">
                <div className="relative aspect-video overflow-hidden rounded-2xl bg-primary-dark">

                  {playing && FULL_VIDEO_URL ? (
                    /* Full video with sound */
                    <iframe
                      className="absolute inset-0 h-full w-full"
                      src={FULL_VIDEO_URL}
                      title={data?.videoHeading || "Founder explanation"}
                      allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen"
                      allowFullScreen
                    />
                  ) : (
                    <>
                      {/* Fallback thumbnail */}
                      <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{
                          backgroundImage: VIDEO_POSTER
                            ? `url(${VIDEO_POSTER})`
                            : "linear-gradient(135deg, var(--color-primary-light), var(--color-primary), var(--color-primary-dark))",
                        }}
                      />

                      {/* 10-second muted preview */}
                      <div
                        ref={previewRef}
                        className={`bl-yt-preview absolute inset-0 overflow-hidden transition-opacity duration-500 ${previewReady ? "opacity-100" : "opacity-0"
                          }`}
                      />

                      {/* Existing play button */}
                      <button
                        type="button"
                        onClick={() => {
                          if (FULL_VIDEO_URL) {
                            setPlaying(true);
                          }
                        }}
                        aria-label="Play founder explanation video"
                        className="group absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                      >
                        <span className="bl-ring absolute h-24 w-24 rounded-full bg-white/50" />

                        <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-white text-primary shadow-2xl transition group-hover:scale-110">
                          <svg
                            className="ml-1 h-8 w-8"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                          >
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </span>
                      </button>

                      {/* Muted preview indicator */}
                      {previewReady && (
                        <div className="pointer-events-none absolute bottom-4 right-4 z-10 rounded-full bg-black/60 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                          Muted Preview
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div className="font-figtree flex items-center justify-between gap-3 px-3 pb-1.5 pt-3 text-sm">
                  <span className="flex items-center gap-2 font-semibold text-neutral-900">
                    <span className="h-2 w-2 rounded-full bg-primary" />
                    {data?.videoLabel}
                  </span>
                  <span className="text-neutral-500">{data?.videoDuration}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
