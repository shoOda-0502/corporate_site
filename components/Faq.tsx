"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { faq } from "@/lib/content";
import { EASE, RiseLines } from "./motion";

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="relative bg-sumi">
      <div className="mx-auto grid max-w-[1600px] gap-y-12 px-6 py-28 md:grid-cols-12 md:gap-x-10 md:px-12 md:py-44 lg:pl-24">
        <div className="md:col-span-4">
          <RiseLines
            lines={[faq.heading]}
            className="whitespace-nowrap font-serif text-[clamp(2.2rem,3.6vw,3.6rem)] leading-[1.3] text-paper md:sticky md:top-28"
          />
        </div>

        <ul className="border-t border-paper/20 md:col-span-7 md:col-start-6">
          {faq.items.map((item, i) => {
            const isOpen = open === i;
            return (
              <li key={item.q} className="border-b border-paper/20">
                <h3 className="font-sans">
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="group flex w-full items-center justify-between gap-6 py-7 text-left md:py-9"
                  >
                    <span className="font-serif text-[clamp(1.1rem,1.7vw,1.45rem)] leading-[1.7] tracking-[0.05em] text-paper transition-colors duration-300 group-hover:text-light">
                      {item.q}
                    </span>
                    <span aria-hidden className="relative h-4 w-4 shrink-0">
                      <span className="absolute left-0 top-1/2 h-px w-4 bg-paper/80" />
                      <span
                        className={`absolute left-0 top-1/2 h-px w-4 bg-paper/80 transition-transform duration-500 ease-[var(--ease-quiet)] ${
                          isOpen ? "rotate-0" : "rotate-90"
                        }`}
                      />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-a-${i}`}
                      role="region"
                      aria-labelledby={`faq-q-${i}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.6, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-[38rem] pb-9 text-[15px] leading-[2.1] text-paper/70 md:pb-11">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
