"use client";

import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { features } from "@/lib/content";
import { FadeIn, RevealImage, RiseLines } from "./motion";

/** 視界に入ったら数字を数え上げる */
function Count({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || !inView) return;
    if (reduce || to === 0) {
      el.textContent = String(to);
      return;
    }
    const controls = animate(0, to, {
      duration: 1.8,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => (el.textContent = String(Math.round(v))),
    });
    return () => controls.stop();
  }, [inView, reduce, to]);

  return <span ref={ref}>{to}</span>;
}

export default function Features() {
  return (
    <section id="features" className="relative bg-paper text-sumi">
      <div className="mx-auto grid max-w-[1600px] gap-y-16 px-6 py-28 md:grid-cols-12 md:gap-x-10 md:px-12 md:py-44 lg:pl-24">
        <div className="md:col-span-5">
          <div className="md:sticky md:top-28">
            <RiseLines
              lines={features.heading}
              className="font-serif text-[clamp(2rem,4.2vw,4rem)] leading-[1.4]"
            />
            <RevealImage
              src="/media/solution.webp"
              alt="石の台座に、きちんと揃えられた書類の束。上から一筋の光が落ちている"
              sizes="(min-width: 768px) 40vw, 100vw"
              className="mt-12 aspect-[16/10] w-full md:mt-16"
            />
          </div>
        </div>

        <ol className="md:col-span-6 md:col-start-7">
          {features.items.map((item, i) => (
            <li
              key={item.title}
              className={`grid grid-cols-[auto_1fr] items-end gap-x-6 border-sumi/15 py-10 md:gap-x-10 md:py-14 ${
                i > 0 ? "border-t" : "md:pt-2"
              }`}
            >
              <p
                className="col-span-2 font-serif text-[clamp(4.5rem,11vw,10rem)] leading-[0.95] tracking-[0.01em]"
                aria-hidden
              >
                <Count to={item.figure} />
                <span className="ml-2 text-[0.28em] tracking-[0.08em]">{item.unit}</span>
              </p>
              <FadeIn className="col-span-2 mt-7 max-w-[34rem] md:ml-[18%]">
                <h3 className="font-serif text-[clamp(1.2rem,1.9vw,1.6rem)] leading-[1.6]">{item.title}</h3>
                <p className="mt-3 text-[15px] leading-[2.1] text-sumi/75">{item.text}</p>
              </FadeIn>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
