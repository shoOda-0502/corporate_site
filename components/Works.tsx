"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { works } from "@/lib/content";
import { hasWebGL } from "@/lib/webgl";
import { EASE, FadeIn, RiseLines } from "./motion";

const GalleryScene = dynamic(() => import("./three/GalleryScene"), { ssr: false });

/** 実績。3D の展示室を回して選び、クリックで一枚に寄る。 */
export default function Works() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { amount: 0.05 });
  const near = useInView(ref, { once: true, margin: "600px 0px" });

  const [mode, setMode] = useState<"pending" | "3d" | "static">("pending");
  const [ready, setReady] = useState(false);
  const [current, setCurrent] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setMode(!reduce && hasWebGL() ? "3d" : "static");
  }, [reduce]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (!inView) setOpen(false);
  }, [inView]);

  const item = works.items[current];
  const count = works.items.length;
  const go = (i: number) => setCurrent(Math.max(0, Math.min(count - 1, i)));

  return (
    <section id="works" className="relative bg-sumi">
      <div className="mx-auto max-w-[1600px] px-6 pt-28 md:px-12 md:pt-40 lg:pl-24">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <RiseLines
            lines={[works.heading]}
            className="font-serif text-[clamp(2.6rem,6vw,5.5rem)] leading-[1.2] text-paper"
          />
          <FadeIn delay={0.2}>
            <p className="max-w-[24rem] text-[15px] leading-[2] text-paper/70">{works.lead}</p>
          </FadeIn>
        </div>
      </div>

      {mode === "static" ? (
        // 3D が使えない環境では、同じ内容を写真の一覧で見せる
        <ul className="mx-auto grid max-w-[1600px] gap-x-6 gap-y-14 px-6 py-16 sm:grid-cols-2 md:px-12 lg:grid-cols-4 lg:pl-24">
          {works.items.map((w) => (
            <li key={w.title}>
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image src={w.image} alt="" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover" />
              </div>
              <p className="mt-5 text-xs tracking-[0.18em] text-light">{w.kind}</p>
              <h3 className="mt-2 font-serif text-xl text-paper">{w.title}</h3>
              <p className="mt-2 text-sm leading-[1.9] text-paper/70">{w.result}</p>
            </li>
          ))}
        </ul>
      ) : (
        <div ref={ref} id="gallery" className="relative mt-6 h-[88svh] min-h-[600px] md:mt-0">
          <div
            className={`absolute inset-0 transition-opacity duration-[1400ms] ${ready ? "opacity-100" : "opacity-0"}`}
          >
            {mode === "3d" && near && (
              <GalleryScene
                images={works.items.map((w) => w.image)}
                current={current}
                open={open}
                onChange={(i) => {
                  setOpen(false);
                  go(i);
                }}
                onToggle={() => setOpen((v) => !v)}
                onReady={() => setReady(true)}
                active={inView}
              />
            )}
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-sumi to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-sumi to-transparent" />

          {/* 閉じているとき：下に題名と送りボタン */}
          <AnimatePresence mode="wait">
            {!open && (
              <motion.div
                key="bar"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-10 mx-auto flex max-w-[1600px] flex-col-reverse gap-5 px-6 pb-8 md:flex-row md:items-end md:justify-between md:px-12 md:pb-12 lg:pl-24"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div aria-live="polite" className="min-h-[5.5rem] md:min-w-0">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={item.title}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.5, ease: EASE }}
                    >
                      <p className="text-xs tracking-[0.18em] text-light">{item.kind}</p>
                      <h3 className="mt-2 font-serif text-lg leading-[1.5] text-paper md:text-3xl">{item.title}</h3>
                      <p className="mt-2 text-xs tracking-[0.12em] text-paper/55">
                        選ぶと詳しく見られます。ドラッグで次の実績へ。
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="pointer-events-auto flex shrink-0 items-center gap-4">
                  <span className="font-serif text-sm tracking-[0.14em] text-paper/70">
                    {current + 1} / {count}
                  </span>
                  <button
                    type="button"
                    onClick={() => go(current - 1)}
                    disabled={current === 0}
                    aria-label="前の実績"
                    className="flex h-12 w-12 items-center justify-center border border-paper/30 text-paper transition-colors duration-300 hover:border-light hover:text-light disabled:opacity-30 disabled:hover:border-paper/30 disabled:hover:text-paper"
                  >
                    <Arrow className="rotate-180" />
                  </button>
                  <button
                    type="button"
                    onClick={() => go(current + 1)}
                    disabled={current === count - 1}
                    aria-label="次の実績"
                    className="flex h-12 w-12 items-center justify-center border border-paper/30 text-paper transition-colors duration-300 hover:border-light hover:text-light disabled:opacity-30 disabled:hover:border-paper/30 disabled:hover:text-paper"
                  >
                    <Arrow />
                  </button>
                </div>
              </motion.div>
            )}

            {/* 開いているとき：寄った額の横（スマートフォンは下）に詳細 */}
            {open && (
              <motion.div
                key="detail"
                role="dialog"
                aria-label={item.title}
                className="absolute inset-x-0 bottom-0 z-10 border-t border-paper/15 bg-sumi/85 px-6 pb-8 pt-7 backdrop-blur-md md:inset-x-auto md:bottom-auto md:left-12 md:top-1/2 md:w-[min(30rem,38vw)] md:-translate-y-1/2 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none lg:left-24"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.7, ease: EASE, delay: 0.2 }}
              >
                <p className="text-xs tracking-[0.2em] text-light">{item.kind}</p>
                <h3 className="mt-3 font-serif text-[clamp(1.4rem,2.5vw,2.4rem)] leading-[1.5] text-paper">
                  {item.title}
                </h3>
                <p className="mt-4 text-[15px] leading-[2] text-paper/85 md:mt-6 md:text-base">{item.result}</p>
                <div className="mt-6 flex items-center gap-7 md:mt-9">
                  <a
                    href="#contact"
                    className="bg-light px-8 py-4 text-sm tracking-[0.16em] text-sumi transition-colors duration-500 hover:bg-paper"
                  >
                    近い内容を相談する
                  </a>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="border-b border-paper/40 py-2 text-sm tracking-[0.16em] text-paper/85 transition-colors duration-300 hover:border-light hover:text-paper"
                  >
                    展示室に戻る
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg width="18" height="10" viewBox="0 0 18 10" fill="none" aria-hidden className={className}>
      <path d="M0 5h16M12 1l4 4-4 4" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}
