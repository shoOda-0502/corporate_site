"use client";

import Image from "next/image";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { solution } from "@/lib/content";
import { FadeIn, RiseLines, Rule } from "./motion";

/**
 * 解決策。Higgsfield の映像（書類が光の線に沿って流れる）を全面に敷き、
 * その下に三つのサービスを大きな文字の行として並べる。
 */
export default function Solution() {
  const banner = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(banner, { amount: 0.15 });
  const [hasVideo, setHasVideo] = useState(false);

  const { scrollYProgress } = useScroll({ target: banner, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1.14, 1]);
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-5%", "5%"]);

  // 見えている間だけ再生する
  useEffect(() => {
    const v = video.current;
    if (!v || reduce) return;
    if (inView) v.play().catch(() => {});
    else v.pause();
  }, [inView, reduce]);

  return (
    <section id="solution" className="relative bg-concrete">
      <div ref={banner} className="relative h-[82svh] min-h-[520px] overflow-hidden">
        <motion.div className="absolute inset-[-6%]" style={{ scale, y }}>
          <Image
            src="/media/hero.webp"
            alt="書類が一本の光の線に沿って、整然と流れていく"
            fill
            sizes="100vw"
            className="object-cover object-[72%_50%] md:object-center"
          />
          <video
            ref={video}
            className={`absolute inset-0 h-full w-full object-cover object-[72%_50%] transition-opacity duration-1000 md:object-center ${
              hasVideo ? "opacity-100" : "opacity-0"
            }`}
            src="/media/flow.mp4"
            muted
            loop
            playsInline
            preload="none"
            aria-hidden
            onLoadedData={() => setHasVideo(true)}
            onError={() => setHasVideo(false)}
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-concrete via-concrete/25 to-sumi/55" />
        <div className="grain absolute inset-0" />

        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1600px] px-6 pb-12 md:px-12 md:pb-20 lg:pl-24">
          <RiseLines
            lines={solution.heading}
            className="font-serif text-[clamp(2.3rem,6.4vw,6rem)] leading-[1.28] text-paper"
          />
        </div>
      </div>

      <div className="mx-auto max-w-[1600px] px-6 pb-28 pt-12 md:px-12 md:pb-44 md:pt-20 lg:pl-24">
        <FadeIn>
          <p className="max-w-[34rem] text-[15px] leading-[2.1] text-paper/75 md:ml-auto md:mr-[8%] md:text-base">
            {solution.lead}
          </p>
        </FadeIn>

        <ul className="mt-16 md:mt-28">
          {solution.services.map((service, i) => (
            <li key={service.name} className="group relative">
              <Rule className="bg-paper/20" />
              {/* ホバーで、罫線の上を光が走る */}
              <span
                aria-hidden
                className="absolute left-0 top-0 h-px w-full origin-left scale-x-0 bg-light transition-transform duration-700 ease-[var(--ease-quiet)] group-hover:scale-x-100"
              />
              <FadeIn delay={0.08 * i}>
                <div className="grid gap-y-4 py-10 md:grid-cols-12 md:items-baseline md:gap-x-10 md:py-14">
                  <h3 className="font-serif text-[clamp(2rem,4.8vw,4.5rem)] leading-[1.2] text-paper transition-transform duration-700 ease-[var(--ease-quiet)] md:col-span-5 md:group-hover:translate-x-4">
                    {service.name}
                  </h3>
                  <p className="text-[15px] leading-[2.1] text-paper/70 md:col-span-5 md:text-base">
                    {service.text}
                  </p>
                  <p className="text-xs leading-[2] tracking-[0.12em] text-paper/45 transition-colors duration-500 group-hover:text-light md:col-span-2 md:text-right">
                    {service.tech}
                  </p>
                </div>
              </FadeIn>
            </li>
          ))}
          <li aria-hidden>
            <Rule className="bg-paper/20" />
          </li>
        </ul>
      </div>
    </section>
  );
}
