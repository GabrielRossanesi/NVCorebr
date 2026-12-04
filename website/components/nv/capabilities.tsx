"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { EngineeringVisual } from "./engineering-visual";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { capabilities } from "@/lib/content";
const complementaryServices = capabilities.filter(
  (service) => !("summary" in service) && service.id !== "platforms",
);

export function Capabilities({ overview = false }: { overview?: boolean }) {
  const services = overview ? complementaryServices : capabilities;
  const [active, setActive] = useState<string>(services[0].id);
  const revealActive = useRef(false);
  useEffect(() => {
    const syncHash = () => {
      const id = location.hash.slice(1);
      if (services.some((c) => c.id === id)) setActive(id);
    };
    let anchorFrame = 0;
    const frame = requestAnimationFrame(() => {
      syncHash();
      anchorFrame = requestAnimationFrame(() => {
        const id = location.hash.slice(1);
        if (
          document.documentElement.dataset.scrollTarget === "0" &&
          services.some((c) => c.id === id)
        ) {
          document
            .getElementById(id)
            ?.scrollIntoView({ block: "start", behavior: "instant" });
        }
      });
    });
    window.addEventListener("hashchange", syncHash);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(anchorFrame);
      window.removeEventListener("hashchange", syncHash);
    };
  }, [services]);
  useEffect(() => {
    document.dispatchEvent(
      new CustomEvent("nv:engineering", { detail: active }),
    );
    if (!revealActive.current) return;
    revealActive.current = false;
    const frame = requestAnimationFrame(() => {
      if (innerWidth > 800) return;
      const target = document.getElementById(active);
      const headerHeight =
        document.querySelector(".site-header")?.getBoundingClientRect()
          .height ?? 80;
      const top = target?.getBoundingClientRect().top;
      // Keep the selected heading visible when the preceding panel collapses.
      if (top !== undefined && top < headerHeight + 16) {
        window.scrollTo({
          top: Math.max(0, scrollY + top - headerHeight - 24),
          behavior: "instant",
        });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [active]);
  return (
    <div className="engineering-studio">
      <div className="engineering-stage">
        <EngineeringVisual active={active} />
      </div>
      <Accordion
        type="single"
        value={active}
        onValueChange={(value) => {
          if (!value) return;
          revealActive.current = true;
          setActive(value);
        }}
        className="capabilities"
      >
        {services.map((c) => (
          <AccordionItem key={c.id} id={c.id} value={c.id}>
            <AccordionTrigger className="capability-title">
              <span>{c.title}</span>
            </AccordionTrigger>
            <AccordionContent forceMount className="capability-description">
              <p>{c.description}</p>
              <Link
                className="text-link capability-contact"
                href={"/contact?intent=" + c.intent}
              >
                {c.action}
              </Link>
              {active === c.id && (
                <div className="capability-inline">
                  <EngineeringVisual active={active} />
                </div>
              )}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
