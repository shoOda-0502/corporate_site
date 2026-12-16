"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { hero, solution } from "@/lib/content";
import { hasWebGL } from "@/lib/webgl";
import { EASE } from "./motion";

const HallScene = dynamic(() => import("./three/HallScene"), { ssr: false });

/**
 * 最初の画面。
 *   1. 暗闇に一本の光の線が走る
 *   2. 線を境に、3D の空間が上下へ開く
 *   3. 見出しが一行ずつ立ち上がる
 * 空間はドラッグで見回せ、光る紙をクリックするとサービスの詳細が開く。
 * 3D が使えない環境と「動きを減らす」設定では、同じ構図の写真を見せる。
 */
export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { amount: 0.05 });

  const [mode, setMode] = useState<"pending" | "3d" | "static">("pending");
  const [sceneReady, setSceneReady] = useState(false);
  const [focus, setFocus] = useState<number | null>(null);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    setMode(!reduce && hasWebGL() ? "3d" : "static");
  }, [reduce]);

  // Esc で閉じる。画面外へ出たときも閉じる
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFocus(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (!inView) setFocus(null);
  }, [inView]);

  // 画面を固定したままスクロールを受け取り、その分だけ 3D の回廊を奥へ進む
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const travel = useRef(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    travel.current = v;
    if (v > 0.02) setTouched(true);
  });
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "-14%"]);
  const fade = useTransform(scrollYProgress, [0.25, 0.8], [1, 0]);
  const sceneScale = useTransform(scrollYProgress, [0, 1], [1, 1]);

  const t0 = reduce ? 0 : 0.2; // 線が走り始める
  const t1 = reduce ? 0 : 1.2; // 空間が開く
  const t2 = reduce ? 0 : 1.9; // 見出しが立ち上がる

  const service = focus !== null ? solution.services[focus] : null;

  return (
    <section
      id="top"
      ref={ref}
      className={`relative bg-sumi ${mode === "static" ? "h-[100svh]" : "h-[190svh]"} min-h-[640px]`}
      aria-label="時間を、取り戻す。"
    >
      <div className="sticky top-0 h-[100svh] min-h-[640px] overflow-hidden">
      {/* 空間 */}
      <motion.div
        className="absolute inset-0"
        initial={reduce ? false : { clipPath: "inset(50% 0% 50% 0%)" }}
        animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
        transition={{ duration: 1.8, ease: [0.76, 0, 0.24, 1], delay: t1 }}
      >
        <motion.div className="absolute inset-0" style={{ scale: sceneScale }}>
          {mode === "static" && (
            <Image
              src="/media/hero.png"
              alt="石とコンクリートの静かな空間を、書類が一本の光の線に沿って整然と流れていく"
              fill
              priority
              sizes="100vw"
              className="slow-push object-cover object-[78%_50%] md:object-center"
            />
          )}
          {mode === "3d" && (
            <div
              className={`absolute inset-0 transition-opacity duration-[1400ms] ${
                sceneReady ? "opacity-100" : "opacity-0"
              }`}
            >
              <HallScene
                services={solution.services}
                focus={focus}
                onFocus={setFocus}
                onReady={() => setSceneReady(true)}
                onInteract={() => setTouched(true)}
                active={inView}
                travel={travel}
              />
            </div>
          )}
        </motion.div>

        {/* 文字を読ませるための影。操作のじゃまをしないよう、触れない層にする */}
        <div
          className="pointer-events-none absolute inset-0"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-sumi via-sumi/45 to-transparent md:bg-gradient-to-r md:from-sumi/95 md:via-sumi/45 md:to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-sumi to-transparent" />
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-sumi/70 to-transparent" />
        </div>
        <div className="grain pointer-events-none absolute inset-0" />
      </motion.div>

      {/* 光の線 */}
      {!reduce && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-1/2 h-px origin-left bg-light shadow-[0_0_24px_2px_rgba(228,173,102,0.7)]"
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 1, opacity: 0 }}
          transition={{
            scaleX: { duration: 1.1, ease: [0.76, 0, 0.24, 1], delay: t0 },
            opacity: { duration: 1.2, ease: "easeOut", delay: t1 + 0.2 },
          }}
        />
      )}

      {/* 文字。層そのものは触れず、ボタンだけ触れる */}
      <motion.div
        className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1600px] flex-col justify-end px-6 pb-8 md:px-12 md:pb-12 lg:pl-24"
        style={{ y: textY, opacity: fade }}
      >
        <motion.div
          animate={{ opacity: focus === null ? 1 : 0, y: focus === null ? 0 : 16 }}
          transition={{ duration: 0.7, ease: EASE }}
          inert={focus !== null}
        >
          <h1 className="font-serif text-[clamp(3.25rem,8.6vw,7.75rem)] leading-[1.14] tracking-[0.04em] text-paper">
            {hero.lines.map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.08em]">
                <motion.span
                  className="block"
                  initial={reduce ? false : { y: "108%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1.4, ease: EASE, delay: t2 + i * 0.16 }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.div
            className="mt-6 max-w-[30rem] md:mt-10"
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: EASE, delay: t2 + 0.55 }}
          >
            <p className="text-[15px] leading-[2] text-paper/80 md:text-base">{hero.lead}</p>

            <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8 md:mt-10">
              <a
                href="#contact"
                className="group pointer-events-auto relative inline-flex items-center justify-center overflow-hidden bg-light px-10 py-[1.15rem] text-sm tracking-[0.16em] text-sumi"
              >
                <span className="absolute inset-0 origin-bottom scale-y-0 bg-paper transition-transform duration-500 ease-[var(--ease-quiet)] group-hover:scale-y-100" />
                <span className="relative">{hero.primary}</span>
              </a>
              <a
                href="#works"
                className="group pointer-events-auto relative self-start py-2 text-sm tracking-[0.16em] text-paper/85 sm:self-auto"
              >
                {hero.secondary}
                <span className="absolute bottom-0 left-0 h-px w-full bg-paper/40" />
                <span className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-light transition-transform duration-500 ease-[var(--ease-quiet)] group-hover:scale-x-100" />
              </a>
            </div>
          </motion.div>
        </motion.div>

        <motion.dl
          className="mt-8 grid grid-cols-3 border-t border-paper/15 md:mt-14"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: focus === null ? 1 : 0 }}
          transition={{ duration: focus === null ? 1.2 : 0.5, ease: EASE, delay: sceneReady || reduce ? 0 : t2 + 0.9 }}
        >
          {hero.facts.map((fact, i) => (
            <div
              key={fact.label}
              className={`pt-4 md:pt-5 ${i > 0 ? "border-l border-paper/15 pl-4 md:pl-8" : ""}`}
            >
              <dt className="text-[10px] tracking-[0.1em] text-paper/55 sm:text-[11px] md:text-xs">{fact.label}</dt>
              <dd className="mt-1 font-serif text-[13px] tracking-[0.04em] text-paper sm:text-[15px] md:text-2xl">
                {fact.value}
              </dd>
            </div>
          ))}
        </motion.dl>
      </motion.div>

      {/* 操作の案内。一度さわったら消える */}
      <AnimatePresence>
        {mode === "3d" && sceneReady && !touched && focus === null && (
          <motion.p
            className="pointer-events-none absolute right-6 top-24 z-10 max-w-[13rem] text-right text-xs leading-[1.9] tracking-[0.12em] text-paper/70 md:right-12 md:top-28 md:max-w-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.3, delay: 0 } }}
            transition={{ duration: 1, delay: reduce ? 0 : 3.4 }}
          >
            ドラッグで見回し、スクロールで奥へ進めます。
            <br />
            光る紙を選ぶと、サービスが開きます。
          </motion.p>
        )}
      </AnimatePresence>

      {/* クリックした紙の詳細 */}
      <AnimatePresence>
        {service && (
          <motion.div
            key={service.name}
            role="dialog"
            aria-label={service.name}
            className="absolute inset-x-0 bottom-0 z-20 border-t border-paper/15 bg-sumi/85 px-6 pb-8 pt-7 backdrop-blur-md md:inset-x-auto md:bottom-auto md:left-12 md:top-1/2 md:w-[min(34rem,42vw)] md:-translate-y-1/2 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none lg:left-24"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.25 }}
          >
            <p className="text-xs tracking-[0.2em] text-light">サービス</p>
            <h2 className="mt-3 font-serif text-[clamp(2rem,5vw,4.25rem)] leading-[1.2] text-paper">
              {service.name}
            </h2>
            <p className="mt-4 text-[15px] leading-[2] text-paper/85 md:mt-7 md:text-base">{service.text}</p>
            <p className="mt-4 text-xs tracking-[0.14em] text-paper/55 md:mt-6">{service.tech}</p>
            <div className="mt-6 flex items-center gap-7 md:mt-10">
              <a
                href="#contact"
                onClick={() => setFocus(null)}
                className="bg-light px-8 py-4 text-sm tracking-[0.16em] text-sumi transition-colors duration-500 hover:bg-paper"
              >
                この内容で相談する
              </a>
              <button
                type="button"
                onClick={() => setFocus(null)}
                className="border-b border-paper/40 py-2 text-sm tracking-[0.16em] text-paper/85 transition-colors duration-300 hover:border-light hover:text-paper"
              >
                空間に戻る
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </section>
  );
}
