import Link from "next/link";
import { ArrowForwardIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import type { AboutContent } from "@/types/content";

interface AboutSectionProps {
  content: AboutContent;
}

export function AboutSection({ content }: AboutSectionProps) {
  return (
    <section className="bg-soft-background contour-bg-light border-b border-outline-variant py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <Reveal variant="fade-right" duration={750} className="lg:col-span-7">
          <div className="flex flex-col gap-6 text-left">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy text-balance">
              {content.headline}
            </h2>
            <p className="font-body text-body-lg text-body-text max-w-2xl text-pretty">
              {content.description}
            </p>
            <div>
              <Link
                href={content.ctaHref}
                className="group inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:text-primary-hover transition-colors duration-300"
              >
                <span>{content.ctaLabel}</span>
                <ArrowForwardIcon className="w-5 h-5 transition-transform duration-300 ease-out group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </Reveal>

        <Reveal variant="fade-left" delay={140} duration={750} className="lg:col-span-5">
          <div className="overflow-hidden rounded-sm border border-outline-variant">
            <img
              src={content.image}
              alt={content.imageAlt}
              className="w-full h-80 lg:h-96 object-cover transition-transform duration-700 ease-out hover:scale-105"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
