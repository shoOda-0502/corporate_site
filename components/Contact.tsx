"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef, useState, type FormEvent } from "react";
import { contact, site } from "@/lib/content";
import { EASE, FadeIn, RiseLines } from "./motion";

type Status = "idle" | "sending" | "done" | "error";

const field =
  "peer w-full border-0 border-b border-paper/30 bg-transparent px-0 pb-3 pt-7 text-base text-paper outline-none transition-colors duration-300 placeholder:text-transparent focus:border-light focus:ring-0";
const label =
  "pointer-events-none absolute left-0 top-7 origin-left text-[15px] text-paper/60 transition-all duration-300 peer-focus:top-0 peer-focus:text-xs peer-focus:text-light peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-xs";

export default function Contact() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [status, setStatus] = useState<Status>("idle");

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1.18, 1]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get("website")) return; // 自動投稿よけ
    setStatus("sending");
    try {
      const res = await fetch(site.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company: String(data.get("company") ?? "").trim(),
          email: String(data.get("email") ?? "").trim(),
          task: String(data.get("task") ?? "").trim(),
          page: window.location.href,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="contact" ref={ref} className="relative overflow-hidden bg-sumi">
      <motion.div className="absolute inset-0" style={{ scale }}>
        <Image
          src="/media/contact.webp"
          alt="暗いコンクリートの広間の奥で、扉が開き、朝の光が床に伸びている"
          fill
          sizes="100vw"
          className="object-cover"
        />
      </motion.div>
      <div className="absolute inset-0 bg-sumi/35" />
      <div className="absolute inset-0 bg-gradient-to-b from-sumi via-transparent to-sumi/80" />
      <div className="grain absolute inset-0" />

      <div className="relative mx-auto grid max-w-[1600px] gap-y-14 px-6 py-28 md:grid-cols-12 md:items-end md:gap-x-10 md:px-12 md:py-48 lg:pl-24">
        <div className="md:col-span-6">
          <RiseLines
            lines={contact.heading}
            className="whitespace-nowrap font-serif text-[clamp(2.6rem,6.2vw,6rem)] leading-[1.25] text-paper"
          />
          <FadeIn delay={0.2}>
            <p className="mt-8 max-w-[30rem] text-[15px] leading-[2.1] text-paper/80 md:text-base">
              {contact.lead}
            </p>
            <ul className="mt-8 space-y-2">
              {contact.points.map((p) => (
                <li key={p} className="flex items-center gap-4 text-sm tracking-[0.08em] text-paper/75">
                  <span aria-hidden className="h-px w-6 bg-light" />
                  {p}
                </li>
              ))}
            </ul>
          </FadeIn>
        </div>

        <FadeIn className="md:col-span-5 md:col-start-8" delay={0.15}>
          <div className="border border-paper/15 bg-sumi/70 p-7 backdrop-blur-md md:p-11">
            <AnimatePresence mode="wait" initial={false}>
              {status === "done" ? (
                <motion.div
                  key="done"
                  role="status"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, ease: EASE }}
                  className="py-10"
                >
                  <span aria-hidden className="block h-px w-12 bg-light" />
                  <h3 className="mt-7 font-serif text-2xl leading-[1.6] text-paper">{contact.done.title}</h3>
                  <p className="mt-4 text-[15px] leading-[2.1] text-paper/75">{contact.done.text}</p>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={onSubmit}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-7"
                >
                  <div className="relative">
                    <input id="company" name="company" required autoComplete="organization" placeholder=" " className={field} />
                    <label htmlFor="company" className={label}>
                      会社名
                    </label>
                  </div>
                  <div className="relative">
                    <input id="email" name="email" type="email" required autoComplete="email" placeholder=" " className={field} />
                    <label htmlFor="email" className={label}>
                      メールアドレス
                    </label>
                  </div>
                  <div className="relative">
                    <textarea id="task" name="task" rows={3} placeholder=" " className={`${field} resize-none`} />
                    <label htmlFor="task" className={label}>
                      減らしたい作業、作りたいもの（任意）
                    </label>
                  </div>
                  {/* 人には見えない欄。入力があれば自動投稿とみなす */}
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="group relative w-full overflow-hidden bg-light py-5 text-sm tracking-[0.18em] text-sumi disabled:opacity-60"
                  >
                    <span className="absolute inset-0 origin-bottom scale-y-0 bg-paper transition-transform duration-500 ease-[var(--ease-quiet)] group-hover:scale-y-100 group-disabled:hidden" />
                    <span className="relative">{status === "sending" ? contact.sending : contact.submit}</span>
                  </button>

                  {status === "error" && (
                    <p role="alert" className="text-sm leading-[1.9] text-[#f0b9a0]">
                      {contact.error}
                      <br />
                      <a href={`mailto:${site.email}`} className="underline underline-offset-4">
                        {site.email}
                      </a>
                    </p>
                  )}
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
