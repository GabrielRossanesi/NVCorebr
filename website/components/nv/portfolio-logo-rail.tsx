"use client";

import Image from "next/image";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

type Logo = {
  href: string;
  name: string;
  src: string;
  background?: "dark";
};

const pixelsPerSecond = 34;

export function PortfolioLogoRail({
  logos,
  heading,
  action,
}: {
  logos: Logo[];
  heading: ReactNode;
  action: ReactNode;
}) {
  const railId = useId();
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const original = useRef<HTMLUListElement>(null);
  const playback = useRef<() => void>(null);
  const [canMove, setCanMove] = useState(false);
  const [paused, setPaused] = useState(false);
  const pauseRequested = useRef(false);
  const canLoop = logos.length >= 4;

  useEffect(() => {
    if (!canLoop || !viewport.current || !track.current || !original.current)
      return;
    const viewportElement: HTMLDivElement = viewport.current;
    const line = track.current;
    const group: HTMLUListElement = original.current;

    let cancelled = false;
    let cleanup: (() => void) | undefined;
    void import("gsap").then(({ gsap }) => {
      if (cancelled) return;
      const media = gsap.matchMedia(viewportElement);
      media.add("(prefers-reduced-motion: no-preference)", () => {
        let width = 0;
        let intersecting = false;
        let prepared = false;
        let activeMedia = true;
        const active = document.activeElement;
        let keyboardFocus =
          active instanceof HTMLElement &&
          group.contains(active) &&
          active.matches(":focus-visible");
        let loop: ReturnType<typeof gsap.to> | undefined;
        function refresh() {
          loop?.paused(
            pauseRequested.current || keyboardFocus || !intersecting,
          );
        }
        function show(link: HTMLElement) {
          const bounds = viewportElement.getBoundingClientRect();
          const rect = link.getBoundingClientRect();
          if (
            loop &&
            (rect.left < bounds.left + 12 || rect.right > bounds.right - 12)
          ) {
            const offset =
              link.offsetLeft - Math.max(16, (bounds.width - rect.width) / 2);
            loop.progress(gsap.utils.clamp(0, 0.9999, offset / width));
          }
        }
        function measure() {
          const next = group.getBoundingClientRect().width;
          if (!next || next === width) return;
          const progress = loop?.progress() ?? 0;
          loop?.revert();
          width = next;
          loop = gsap
            .fromTo(
              line,
              { x: 0 },
              {
                x: -width,
                duration: width / pixelsPerSecond,
                ease: "none",
                repeat: -1,
                paused: true,
              },
            )
            .progress(progress);
          const currentLink = document.activeElement;
          if (
            keyboardFocus &&
            currentLink instanceof HTMLElement &&
            group.contains(currentLink)
          )
            show(currentLink);
          refresh();
        }
        function focusIn(event: FocusEvent) {
          const link = event.target;
          keyboardFocus =
            link instanceof HTMLElement &&
            group.contains(link) &&
            link.matches(":focus-visible");
          refresh();
          if (keyboardFocus && link instanceof HTMLElement) show(link);
        }
        function focusOut(event: FocusEvent) {
          if (
            event.relatedTarget instanceof Node &&
            group.contains(event.relatedTarget)
          )
            return;
          keyboardFocus = false;
          refresh();
        }
        const resize = new ResizeObserver(measure);
        const observer = new IntersectionObserver(([entry]) => {
          intersecting = entry.isIntersecting;
          if (intersecting && !prepared) {
            prepared = true;
            // A translated copy may remain outside the browser's lazy-loading range.
            const images = Array.from(line.querySelectorAll("img"));
            void Promise.all(
              images.map((image) => {
                image.loading = "eager";
                return image.decode();
              }),
            ).then(
              () => {
                if (!activeMedia) return;
                viewportElement.dataset.moving = "true";
                setCanMove(true);
                measure();
                resize.observe(group);
              },
              () => {
                // Keep the static, scrollable row available if an asset fails.
              },
            );
          }
          refresh();
        });
        playback.current = refresh;
        observer.observe(viewportElement);
        viewportElement.addEventListener("focusin", focusIn);
        viewportElement.addEventListener("focusout", focusOut);
        return () => {
          activeMedia = false;
          loop?.revert();
          resize.disconnect();
          observer.disconnect();
          delete viewportElement.dataset.moving;
          playback.current = null;
          setCanMove(false);
          viewportElement.removeEventListener("focusin", focusIn);
          viewportElement.removeEventListener("focusout", focusOut);
        };
      });
      cleanup = () => media.revert();
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [canLoop]);

  function togglePause() {
    pauseRequested.current = !pauseRequested.current;
    setPaused(pauseRequested.current);
    playback.current?.();
  }

  function renderLogos(copy: boolean) {
    return logos.map(({ name, src, href, background }) => (
      <li key={href}>
        <Link
          href={href}
          className="portfolio-rail-link"
          aria-label={copy ? undefined : `Ver projeto de ${name}`}
          tabIndex={copy ? -1 : undefined}
          onPointerDown={copy ? (event) => event.preventDefault() : undefined}
        >
          <span
            className="portfolio-rail-mark"
            data-logo-background={background}
          >
            <Image
              src={src}
              alt=""
              width={176}
              height={60}
              unoptimized
              draggable={false}
            />
          </span>
        </Link>
      </li>
    ));
  }

  return (
    <div
      className={
        canLoop ? "portfolio-rail portfolio-rail-loop" : "portfolio-rail"
      }
    >
      <div className="home-portfolio-heading">
        {heading}
        <div className="home-portfolio-actions">
          {action}
          {canLoop && (
            <button
              className="portfolio-rail-control"
              data-ready={canMove ? "" : undefined}
              type="button"
              aria-controls={railId}
              aria-label={
                paused
                  ? "Retomar animação das marcas"
                  : "Pausar animação das marcas"
              }
              onClick={togglePause}
            >
              {paused ? (
                <Play aria-hidden="true" />
              ) : (
                <Pause aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>
      {logos.length > 0 && (
        <div ref={viewport} className="portfolio-rail-window" id={railId}>
          <div ref={track} className="portfolio-rail-track">
            <ul
              ref={original}
              className="portfolio-rail-group"
              aria-label="Marcas no portfólio"
            >
              {renderLogos(false)}
            </ul>
            {canLoop && (
              <ul
                className="portfolio-rail-group portfolio-rail-copy"
                aria-hidden="true"
              >
                {renderLogos(true)}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
