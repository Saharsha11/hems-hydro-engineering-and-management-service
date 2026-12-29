import { Reveal } from "@/components/Reveal";
import type { PageHeroContent } from "@/types/content";

interface AboutHeroSectionProps {
  content: PageHeroContent;
}

export function AboutHeroSection({ content }: AboutHeroSectionProps) {
  return (
    <section className="relative bg-navy overflow-hidden">
      <img
        src={content.image}
        alt={content.imageAlt}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 hero-left-overlay" aria-hidden="true" />
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 lg:py-32 grid grid-cols-12">
        <div className="col-span-12 lg:col-span-7 flex flex-col gap-4 text-left">
          <Reveal variant="fade-up" duration={800}>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-navy text-balance">
              {content.headline}
            </h1>
          </Reveal>
          <Reveal variant="fade-up" delay={140} duration={800}>
            <p className="font-body text-body-lg text-on-navy/90 max-w-2xl text-pretty">
              {content.description}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
