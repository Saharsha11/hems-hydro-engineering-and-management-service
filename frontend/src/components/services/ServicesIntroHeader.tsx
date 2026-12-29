import Link from "next/link";
import { ArrowForwardIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import type { ServicesIntroContent } from "@/types/content";

interface ServicesIntroHeaderProps {
  content: ServicesIntroContent;
}

export function ServicesIntroHeader({ content }: ServicesIntroHeaderProps) {
  return (
    <section className="bg-soft-background contour-bg-light border-b border-outline-variant py-16 lg:py-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
        <Reveal variant="fade-up" duration={750} className="lg:col-span-8">
          <div className="flex flex-col gap-4 text-left">
            <span className="font-label text-label-md text-primary uppercase tracking-wide">
              {content.eyebrow}
            </span>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-navy text-balance">
              {content.headline}
            </h1>
            <p className="font-body text-body-lg text-body-text max-w-2xl text-pretty">
              {content.description}
            </p>
          </div>
        </Reveal>
        <Reveal variant="fade-left" delay={140} duration={750} className="lg:col-span-4 flex lg:justify-end">
          <Link
            href={content.ctaHref}
            className="group inline-flex items-center gap-2 font-label text-label-md text-primary hover:text-primary-hover transition-colors duration-300"
          >
            <span>{content.ctaLabel}</span>
            <ArrowForwardIcon className="w-[18px] h-[18px] transition-transform duration-300 ease-out group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
