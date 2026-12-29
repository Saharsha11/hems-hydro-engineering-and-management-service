import Link from "next/link";
import { ArrowForwardIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import type { HeroContent } from "@/types/content";

interface HeroSectionProps {
  content: HeroContent;
}

export function HeroSection({ content }: HeroSectionProps) {
  return (
    <section className="relative bg-navy overflow-hidden">
      <img
        src={content.image}
        alt={content.imageAlt}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 hero-left-overlay" aria-hidden="true" />
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-28 lg:py-36 grid grid-cols-12">
        <div className="col-span-12 lg:col-span-7 flex flex-col gap-6 items-start text-left">
          <Reveal variant="fade-up" duration={800}>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-navy text-balance">
              {content.headline}
            </h1>
          </Reveal>
          <Reveal variant="fade-up" delay={140} duration={800}>
            <p className="font-body text-body-lg text-on-navy/90 max-w-xl text-pretty">
              {content.description}
            </p>
          </Reveal>
          <Reveal variant="fade-up" delay={260} duration={800}>
            <div className="pt-2">
              <Link
                href={content.ctaHref}
                className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-sm bg-accent text-on-accent font-label text-label-lg hover:brightness-95 transition-all duration-300 ease-out"
              >
                <span>{content.ctaLabel}</span>
                <ArrowForwardIcon className="w-5 h-5 transition-transform duration-300 ease-out group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
