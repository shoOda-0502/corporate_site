"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { useRef } from "react";
import { flow } from "@/lib/content";
import { FadeIn, RiseLines } from "./motion";

/** ご依頼の流れ。光の線が、読み進めた段まで伸びていく。 */
export default function Flow() {
  const list = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 70%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 80, damping: 22 });

  return (
    <section id="flow" className="relative bg-paper text-sumi">
      <div className="mx-auto grid max-w-[1600px] gap-y-14 px-6 py-28 md:grid-cols-12 md:gap-x-10 md:px-12 md:py-44 lg:pl-24">
        <div className="md:col-span-4">
          <div className="md:sticky md:top-28">
            <RiseLines
              lines={[flow.heading]}
              className="whitespace-nowrap font-serif text-[clamp(2.2rem,3.6vw,3.6rem)] leading-[1.3]"
            />
            <FadeIn delay={0.2}>
              <p className="mt-6 text-[15px] leading-[2] text-sumi/70">{flow.note}</p>
            </FadeIn>
          </div>
        </div>

        <ol ref={list} className="relative md:col-span-7 md:col-start-6">
          <div aria-hidden className="absolute bottom-0 left-[1.15rem] top-0 w-px bg-sumi/15 md:left-[1.65rem]">
            <motion.div
              className="h-full w-full origin-top bg-[#b9813a]"
              style={{ scaleY: reduce ? 1 : scaleY }}
            />
          </div>

          {flow.steps.map((step, i) => (
            <li key={step.title} className="relative grid grid-cols-[2.4rem_1fr] gap-x-6 pb-14 last:pb-0 md:grid-cols-[3.4rem_1fr] md:gap-x-10 md:pb-20">
              <span className="relative z-10 flex h-[2.4rem] w-[2.4rem] items-center justify-center rounded-full border border-sumi/25 bg-paper font-serif text-sm md:h-[3.4rem] md:w-[3.4rem] md:text-lg">
                {i + 1}
              </span>
              <FadeIn>
                <h3 className="font-serif text-[clamp(1.4rem,2.4vw,2.1rem)] leading-[1.5] md:pt-1.5">
                  {step.title}
                </h3>
                <p className="mt-3 max-w-[32rem] text-[15px] leading-[2.1] text-sumi/75">{step.text}</p>
              </FadeIn>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
