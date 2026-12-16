"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useEffect, useState } from "react";
import { nav, site, hero } from "@/lib/content";
import { EASE } from "./motion";

export default function Header() {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  // 下へ読み進める間は隠し、少し戻ると現れる
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setSolid(y > 80);
    if (open) return;
    if (y > prev && y > 400) setHidden(true);
    else if (y < prev) setHidden(false);
  });

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <motion.header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
          solid && !open ? "bg-sumi/75 backdrop-blur-md" : "bg-transparent"
        }`}
        initial={false}
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        {/* 導入の演出が終わってから、静かに現れる */}
        <motion.div
          className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-6 md:h-20 md:px-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, ease: EASE, delay: 2.4 }}
        >
          <a href="#top" className="font-serif text-lg tracking-[0.12em] text-paper md:text-xl">
            {site.wordmark}
          </a>

          <nav aria-label="ページ内" className="hidden items-center gap-10 lg:flex">
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="group relative text-[13px] tracking-[0.14em] text-paper/75 transition-colors duration-300 hover:text-paper"
              >
                {item.label}
                <span className="absolute -bottom-1.5 left-0 h-px w-full origin-left scale-x-0 bg-light transition-transform duration-500 ease-[var(--ease-quiet)] group-hover:scale-x-100" />
              </a>
            ))}
            <a
              href="#contact"
              className="border border-paper/35 px-6 py-2.5 text-[13px] tracking-[0.14em] text-paper transition-colors duration-500 hover:border-light hover:bg-light hover:text-sumi"
            >
              {hero.primary}
            </a>
          </nav>

          <button
            type="button"
            className="relative -mr-2 flex h-11 w-11 items-center justify-center lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "メニューを閉じる" : "メニューを開く"}
            onClick={() => setOpen((v) => !v)}
          >
            <span
              className={`absolute h-px w-6 bg-paper transition-transform duration-500 ease-[var(--ease-quiet)] ${
                open ? "rotate-45" : "-translate-y-[4px]"
              }`}
            />
            <span
              className={`absolute h-px w-6 bg-paper transition-transform duration-500 ease-[var(--ease-quiet)] ${
                open ? "-rotate-45" : "translate-y-[4px]"
              }`}
            />
          </button>
        </motion.div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-40 flex flex-col justify-between bg-sumi px-6 pb-10 pt-28 lg:hidden"
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <nav aria-label="メニュー" className="flex flex-col">
              {nav.map((item, i) => (
                <motion.a
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="border-b border-paper/12 py-6 font-serif text-2xl tracking-[0.1em] text-paper"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, ease: EASE, delay: 0.25 + i * 0.07 }}
                >
                  {item.label}
                </motion.a>
              ))}
            </nav>
            <a
              href="#contact"
              onClick={() => setOpen(false)}
              className="bg-light py-5 text-center text-sm tracking-[0.16em] text-sumi"
            >
              {hero.primary}
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
