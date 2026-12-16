"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";
import { experience } from "@/lib/content";

function Scene({
  text,
  index,
  total,
  progress,
}: {
  text: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  // 画面を固定している間を等分し、一場面ずつ入れ替える
  const span = 1 / total;
  const start = index * span;
  const first = index === 0;
  const last = index === total - 1;
  const opacity = useTransform(
    progress,
    [start, start + span * 0.25, start + span * 0.75, start + span],
    [first ? 1 : 0, 1, 1, last ? 1 : 0],
  );
  const y = useTransform(progress, [start, start + span], ["18px", "-18px"]);

  return (
    <motion.p
      className="absolute inset-x-0 bottom-0 font-serif text-[clamp(1.9rem,5.2vw,5rem)] leading-[1.4] tracking-[0.06em] text-paper"
      style={{ opacity, y }}
    >
      {text}
    </motion.p>
  );
}

/** 導入後の朝を、一枚の写真と三つの言葉で体験させる。スクロールで場面が進む。 */
export default function Experience() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1.22, 1]);
  const shade = useTransform(scrollYProgress, [0, 1], [0.5, 0.18]);
  const bar = useTransform(scrollYProgress, [0, 1], [0, 1]);

  if (reduce) {
    return (
      <section id="experience" className="relative bg-sumi">
        <div className="relative h-[70svh]">
          <Image src="/media/experience.webp" alt="夜明けの光が差す、片づいた執務室" fill sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-sumi/40" />
        </div>
        <div className="mx-auto max-w-[1600px] space-y-6 px-6 py-20 md:px-12 lg:pl-24">
          <p className="text-[13px] tracking-[0.2em] text-light">{experience.label}</p>
          {experience.scenes.map((s) => (
            <p key={s} className="font-serif text-3xl leading-[1.5] text-paper">
              {s}
            </p>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section id="experience" ref={ref} className="relative h-[320vh] bg-sumi">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <motion.div className="absolute inset-0" style={{ scale }}>
          <Image
            src="/media/experience.webp"
            alt="夜明けの光が差す、片づいた執務室。机の上にはノートパソコンとカップだけがある"
            fill
            sizes="100vw"
            className="object-cover object-[38%_50%] md:object-center"
          />
        </motion.div>
        <motion.div className="absolute inset-0 bg-sumi" style={{ opacity: shade }} />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-sumi/90 to-transparent" />
        <div className="grain absolute inset-0" />

        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1600px] px-6 pb-14 md:px-12 md:pb-20 lg:pl-24">
          <p className="text-[13px] tracking-[0.2em] text-light">{experience.label}</p>
          <div className="relative mt-6 h-[8.5em] text-[clamp(1.9rem,5.2vw,5rem)] md:h-[3em]">
            {experience.scenes.map((text, i) => (
              <Scene key={text} text={text} index={i} total={experience.scenes.length} progress={scrollYProgress} />
            ))}
          </div>
          <div className="mt-10 h-px w-full bg-paper/20">
            <motion.div className="h-full origin-left bg-light" style={{ scaleX: bar }} />
          </div>
        </div>
      </div>
    </section>
  );
}
