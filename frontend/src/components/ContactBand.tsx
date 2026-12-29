import Link from "next/link";
import { ArrowForwardIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import type { ContactBandContent } from "@/types/content";

interface ContactBandProps {
  content: ContactBandContent;
}

export function ContactBand({ content }: ContactBandProps) {
  return (
    <section className="bg-navy contour-bg-navy text-on-navy py-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <Reveal variant="fade-right" duration={750} className="lg:col-span-8">
          <div className="flex flex-col gap-3 text-left">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-navy text-balance">
              {content.headline}
            </h2>
            <p className="font-body text-body-lg text-on-navy/85 max-w-2xl text-pretty">
              {content.description}
            </p>
          </div>
        </Reveal>
        <Reveal variant="fade-left" delay={140} duration={750} className="lg:col-span-4 flex lg:justify-end">
          <Link
            href={content.ctaHref}
            className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-sm bg-accent text-on-accent font-label text-label-lg hover:brightness-95 transition-all duration-300 ease-out"
          >
            <span>{content.ctaLabel}</span>
            <ArrowForwardIcon className="w-5 h-5 transition-transform duration-300 ease-out group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
