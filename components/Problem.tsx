"use client";

import { problem } from "@/lib/content";
import { FadeIn, RevealImage, RiseLines, Rule } from "./motion";

export default function Problem() {
  return (
    <section id="problem" className="relative bg-sumi">
      <div className="mx-auto grid max-w-[1600px] gap-y-14 px-6 py-28 md:grid-cols-12 md:gap-x-10 md:px-12 md:py-44 lg:pl-24">
        <div className="md:col-span-5">
          <div className="md:sticky md:top-28">
            <RevealImage
              src="/media/problem.webp"
              alt="夕暮れの机に積み上がった書類の山と、砂時計"
              sizes="(min-width: 768px) 40vw, 100vw"
              from="left"
              className="aspect-[4/5] w-full"
            />
          </div>
        </div>

        <div className="md:col-span-6 md:col-start-7 md:pt-10">
          <RiseLines
            lines={[problem.heading]}
            className="font-serif text-[clamp(1.9rem,3.6vw,3.25rem)] leading-[1.5] text-paper"
          />

          <ul className="mt-14 md:mt-24">
            {problem.items.map((item, i) => (
              <li key={item.title}>
                <Rule className="bg-paper/20" delay={i * 0.05} />
                <FadeIn className="py-9 md:py-12" delay={0.1}>
                  <h3 className="font-serif text-[clamp(1.3rem,2.1vw,1.9rem)] leading-[1.6] text-paper">
                    {item.title}
                  </h3>
                  <p className="mt-4 max-w-[32rem] text-[15px] leading-[2.1] text-paper/65">{item.text}</p>
                </FadeIn>
              </li>
            ))}
            <li aria-hidden>
              <Rule className="bg-paper/20" />
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
