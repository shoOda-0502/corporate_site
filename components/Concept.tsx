"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";
import { concept } from "@/lib/content";
import { FadeIn, RevealImage } from "./motion";

function Char({
  char,
  progress,
  range,
}: {
  char: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return <motion.span style={{ opacity }}>{char}</motion.span>;
}

/** 石の明るさに切り替わる、ページで最初の「明るい部屋」。 */
export default function Concept() {
  const ref = useRef<HTMLHeadingElement>(null);
  const reduce = useReducedMotion();
  // 読み進めるのに合わせて、一文字ずつ墨が乗っていく
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "start 35%"] });
  const chars = Array.from(concept.statement);

  return (
    <section id="concept" className="relative bg-paper text-sumi">
      <div className="mx-auto grid max-w-[1600px] gap-y-16 px-6 py-28 md:grid-cols-12 md:gap-x-10 md:px-12 md:py-44 lg:pl-24">
        <div className="md:col-span-7 md:pt-24">
          <FadeIn>
            <p className="text-[13px] tracking-[0.2em] text-sumi/55">私たちの考え</p>
          </FadeIn>

          <h2
            ref={ref}
            className="mt-8 font-serif text-[clamp(2.4rem,6.4vw,6rem)] leading-[1.3] tracking-[0.06em]"
            aria-label={concept.statement}
          >
            {reduce
              ? concept.statement
              : chars.map((char, i) => (
                  <Char
                    key={i}
                    char={char}
                    progress={scrollYProgress}
                    range={[i / chars.length, Math.min(1, (i + 1.5) / chars.length)]}
                  />
                ))}
          </h2>

          <div className="mt-14 max-w-[34rem] space-y-7 md:mt-20 md:ml-[16%]">
            {concept.body.map((text, i) => (
              <FadeIn key={i} delay={i * 0.12}>
                <p className="text-[15px] leading-[2.2] text-sumi/80 md:text-base">{text}</p>
              </FadeIn>
            ))}
          </div>
        </div>

        <div className="md:col-span-4 md:col-start-9">
          <RevealImage
            src="/media/concept.webp"
            alt="石の回廊に、朝の光が斜めに差し込んでいる"
            sizes="(min-width: 768px) 33vw, 100vw"
            className="aspect-[3/4] w-[78%] md:w-full"
          />
          <FadeIn delay={0.3}>
            <p className="mt-5 max-w-[16rem] text-xs leading-[2] tracking-[0.1em] text-sumi/50">
              余白があるから、光が入る。
              <br />
              仕事の時間も同じだと考えています。
            </p>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
