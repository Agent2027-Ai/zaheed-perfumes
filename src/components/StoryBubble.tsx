"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X, ChevronLeft, ChevronRight, Instagram, Volume2, VolumeX } from "lucide-react";

interface StorySlide {
  id: string;
  mediaType: "IMAGE" | "VIDEO";
  mediaUrl: string;
  tag: string;
  title?: string;
  caption?: string;
  ctaLabel?: string;
  ctaHref?: string;
  permalink?: string;
  isLiveIg?: boolean;
}

const FALLBACK_STORIES: StorySlide[] = [
  {
    id: "1",
    mediaType: "IMAGE",
    mediaUrl: "/images/zaheed/brand-rbwei5.webp",
    tag: "FEATURED • FOR HIM",
    title: "African Oudh",
    caption: "Rare Agarwood layered with golden caramel & creamy vanilla. 10ml, 30ml & 50ml.",
    ctaLabel: "Shop African Oudh",
    ctaHref: "/product/african-oudh",
  },
  {
    id: "2",
    mediaType: "IMAGE",
    mediaUrl: "/images/zaheed/brand-npyvxw.webp",
    tag: "TRENDING • FOR HER",
    title: "Baddie Boa",
    caption: "Sparkling clementine, sambac jasmine & velvet rose in a gold crown bottle.",
    ctaLabel: "Shop Baddie Boa",
    ctaHref: "/product/baddie-boa-for-her-zaheed-perfumes",
  },
  {
    id: "3",
    mediaType: "IMAGE",
    mediaUrl: "/images/zaheed/gift-set-1-a5h1mj.webp",
    tag: "BEST VALUE • ₹399",
    title: "Build Your Gift Hamper",
    caption: "Pick any 3 signature 10ml pocket sprays for ₹399 & save ₹48 automatically.",
    ctaLabel: "Build Gift Hamper",
    ctaHref: "/discovery-pack",
  },
];

function timeAgo(iso?: string) {
  if (!iso) return "LIVE NOW";
  const mins = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
}

export function StoryBubble() {
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const [muted, setMuted] = useState(true);
  const [slides, setSlides] = useState<StorySlide[]>(FALLBACK_STORIES);
  const [isLiveIg, setIsLiveIg] = useState(false);

  useEffect(() => {
    fetch("/api/instagram/stories", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.live && Array.isArray(d.stories) && d.stories.length > 0) {
          setSlides(
            d.stories.map(
              (s: { id: string; mediaType: "IMAGE" | "VIDEO"; mediaUrl: string; timestamp?: string; permalink?: string }) => ({
                id: s.id,
                mediaType: s.mediaType,
                mediaUrl: s.mediaUrl,
                tag: `LIVE ON INSTAGRAM • ${timeAgo(s.timestamp)}`,
                permalink: s.permalink,
                isLiveIg: true,
              })
            )
          );
          setIsLiveIg(true);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!open) return;
    const currentSlide = slides[idx];
    const duration = currentSlide?.mediaType === "VIDEO" ? 12000 : 5500;
    const t = setInterval(() => {
      setIdx((cur) => {
        if (cur >= slides.length - 1) {
          setOpen(false);
          return 0;
        }
        return cur + 1;
      });
    }, duration);
    return () => clearInterval(t);
  }, [open, idx, slides]);

  const current = slides[idx] || slides[0];

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setIdx(0);
          setOpen(true);
        }}
        className="group relative flex shrink-0 flex-col items-center gap-2"
      >
        <div
          className="relative h-14 w-14 rounded-full p-[2.5px] transition-transform duration-300 group-hover:scale-105 sm:h-16 sm:w-16"
          style={{
            background: "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
          }}
        >
          <div
            className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-2 p-1.5"
            style={{ borderColor: "var(--bg)", background: "#08080a" }}
          >
            <img
              src="/images/zaheed-logo-nav.png"
              alt="Zaheed Perfumes Stories"
              className="h-full w-full object-contain"
            />
          </div>
          <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-pink-600 to-amber-500 px-1.5 py-[1px] text-[8px] font-bold uppercase tracking-wider text-white shadow">
            {isLiveIg ? "LIVE" : "STORY"}
          </span>
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--gold)" }}>
          IG Stories
        </span>
      </button>

      {/* Instant In-Site Instagram-Style Story Viewer (Supports Live IG Images & Videos) */}
      {open && current && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative flex h-[86vh] max-h-[720px] w-full max-w-[390px] flex-col overflow-hidden rounded-2xl border bg-[#0c0c0e] shadow-2xl"
            style={{ borderColor: "var(--border-strong)" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Progress Bars */}
            <div className="absolute left-3 right-3 top-3 z-20 flex gap-1.5">
              {slides.map((s, i) => (
                <div key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: i <= idx ? "100%" : "0%",
                      background: "var(--gold-gradient)",
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Header */}
            <div className="absolute left-3 right-3 top-6 z-20 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img
                  src="/images/zaheed-logo-nav.png"
                  alt="Zaheed"
                  className="h-7 w-7 rounded-full border border-[#d4af37]/60 bg-black p-0.5 object-contain"
                />
                <div>
                  <div className="text-xs font-bold text-white">@zaheed_perfumes</div>
                  <div className="text-[10px] text-[#f0d27a]">{current.tag}</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {current.mediaType === "VIDEO" && (
                  <button
                    onClick={() => setMuted((m) => !m)}
                    className="rounded-full bg-black/60 p-1.5 text-white hover:bg-black"
                    aria-label={muted ? "Unmute" : "Mute"}
                  >
                    {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </button>
                )}
                <button
                  onClick={() => setOpen(false)}
                  className="rounded-full bg-black/60 p-1.5 text-white hover:bg-black"
                  aria-label="Close stories"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Media: Live IG Video or Image */}
            {current.mediaType === "VIDEO" ? (
              <video
                key={current.mediaUrl}
                src={current.mediaUrl}
                autoPlay
                playsInline
                muted={muted}
                loop
                className="h-full w-full object-cover"
              />
            ) : (
              <img
                key={current.mediaUrl}
                src={current.mediaUrl}
                alt={current.title || "Zaheed Perfumes Story"}
                className="h-full w-full object-cover"
              />
            )}

            {/* Tap Left / Right Controls */}
            <button
              type="button"
              onClick={() => setIdx((i) => Math.max(0, i - 1))}
              aria-label="Previous story"
              className="absolute left-2 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/50 p-1.5 text-white hover:bg-black/80"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => (idx < slides.length - 1 ? setIdx(idx + 1) : setOpen(false))}
              aria-label="Next story"
              className="absolute right-2 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/50 p-1.5 text-white hover:bg-black/80"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            {/* Bottom Caption + Actions */}
            <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black via-black/85 to-transparent p-5 pt-16 text-white">
              {current.title && <h3 className="font-serif text-3xl text-[#f0d27a]">{current.title}</h3>}
              {current.caption && <p className="mt-1 text-xs leading-relaxed text-neutral-300">{current.caption}</p>}
              <div className="mt-4 flex flex-col gap-2">
                {current.ctaHref && current.ctaLabel && (
                  <Link
                    href={current.ctaHref}
                    onClick={() => setOpen(false)}
                    className="btn-gold block w-full py-2.5 text-center text-[11px]"
                  >
                    {current.ctaLabel}
                  </Link>
                )}
                <a
                  href={current.permalink || "https://www.instagram.com/zaheed_perfumes/"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded border border-white/25 bg-white/10 py-2 text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-white/20"
                >
                  <Instagram className="h-3.5 w-3.5" /> Open @zaheed_perfumes on Instagram
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
