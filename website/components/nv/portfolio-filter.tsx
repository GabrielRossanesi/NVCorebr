"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { PortfolioCategory } from "@/lib/portfolio";

type Entry = { id: string; slug: string; category: PortfolioCategory };
type Category = { id: PortfolioCategory; label: string };
type Filter = PortfolioCategory | "all";

export function PortfolioFilter({
  entries,
  categories,
  children,
}: {
  entries: Entry[];
  categories: Category[];
  children: ReactNode[];
}) {
  const list = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [target, setTarget] = useState("");
  const visible = entries.filter(
    (item) => filter === "all" || filter === item.category,
  );

  useEffect(() => {
    function resolveHash() {
      const entry = entries.find(({ id }) => `#${id}` === window.location.hash);
      if (entry) {
        setFilter((current) => (current === "all" ? current : entry.category));
      }
      setTarget(entry?.id ?? "");
    }
    resolveHash();
    window.addEventListener("hashchange", resolveHash);
    window.addEventListener("popstate", resolveHash);
    return () => {
      window.removeEventListener("hashchange", resolveHash);
      window.removeEventListener("popstate", resolveHash);
    };
  }, [entries]);

  useEffect(() => {
    if (!target) return;
    const frame = requestAnimationFrame(() => {
      const article = document.getElementById(target);
      if (!article?.hidden) {
        article?.focus({ preventScroll: true });
        article?.scrollIntoView({ block: "start" });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [target, filter]);

  useEffect(() => {
    const section = list.current;
    if (!section) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);
        const media = gsap.matchMedia(section);
        media.add("(prefers-reduced-motion: no-preference)", () => {
          section
            .querySelectorAll("article:not([hidden]) .portfolio-visual")
            .forEach((visual) => {
              if (target && visual.closest("article")?.id === target) return;
              gsap.from(visual, {
                y: 12,
                opacity: 0.9,
                duration: 0.36,
                ease: "power2.out",
                clearProps: "transform,opacity",
                scrollTrigger: {
                  trigger: visual,
                  start: "top 93%",
                  once: true,
                },
              });
            });
        });
        dispose = () => media.revert();
      },
    );
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [filter, target]);

  function select(id: Filter) {
    if (
      target &&
      id !== "all" &&
      entries.find((entry) => entry.id === target)?.category !== id
    ) {
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname + window.location.search,
      );
      setTarget("");
    }
    setFilter(id);
  }

  return (
    <>
      {categories.length > 1 && (
        <div className="surface-light">
          <div className="wrap portfolio-filter-bar">
            <div
              role="group"
              className="portfolio-filters"
              aria-label="Filtrar projetos"
            >
              {[
                { id: "all" as const, label: "Todos os projetos" },
                ...categories,
              ].map(({ id, label }) => (
                <button
                  type="button"
                  key={id}
                  aria-pressed={filter === id}
                  aria-controls="portfolio-projects"
                  onClick={() => select(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="sr-only" role="status">
              {visible.length === 1
                ? "1 projeto"
                : `${visible.length} projetos`}
            </p>
          </div>
        </div>
      )}
      <div id="portfolio-projects" className="portfolio-list" ref={list}>
        {entries.map(({ id, slug, category }, index) => (
          <article
            key={id}
            id={id}
            className="portfolio-project surface-light"
            aria-labelledby={`${slug}-title`}
            tabIndex={-1}
            hidden={filter !== "all" && category !== filter}
          >
            {children[index]}
          </article>
        ))}
      </div>
    </>
  );
}
