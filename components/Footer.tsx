import { nav, site } from "@/lib/content";

export default function Footer() {
  return (
    <footer className="bg-sumi">
      <div className="mx-auto max-w-[1600px] px-6 pb-10 pt-16 md:px-12 md:pt-24 lg:pl-24">
        <div className="flex flex-col gap-10 border-t border-paper/15 pt-12 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-serif text-3xl tracking-[0.1em] text-paper md:text-5xl">{site.wordmark}</p>
            <p className="mt-4 text-sm tracking-[0.12em] text-paper/55">共に高め、共に豊かに。</p>
          </div>
          <nav aria-label="フッター" className="flex flex-wrap gap-x-8 gap-y-3">
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[13px] tracking-[0.14em] text-paper/65 transition-colors duration-300 hover:text-light"
              >
                {item.label}
              </a>
            ))}
            <a
              href="/"
              className="text-[13px] tracking-[0.14em] text-paper/65 transition-colors duration-300 hover:text-light"
            >
              コーポレートサイト
            </a>
          </nav>
        </div>
        <p className="mt-14 text-xs tracking-[0.12em] text-paper/40">
          © {new Date().getFullYear()} {site.name}
        </p>
      </div>
    </footer>
  );
}
