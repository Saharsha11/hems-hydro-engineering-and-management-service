import Link from "next/link";
import { ArrowForwardIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import type { ServiceFullDetail } from "@/types/content";

interface ServiceDetailHeroProps {
  service: ServiceFullDetail;
}

export function ServiceDetailHero({ service }: ServiceDetailHeroProps) {
  return (
    <section className="relative bg-navy overflow-hidden border-b border-on-navy/15">
      <img
        src={service.heroImage}
        alt={service.heroImageAlt}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-navy/80" aria-hidden="true" />
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 lg:py-24 flex flex-col gap-6 items-start text-left">
        <Reveal variant="fade-up" duration={650}>
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-on-navy/80">
            <Link href="/" className="font-body text-body-sm hover:text-on-navy transition-colors">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/services" className="font-body text-body-sm hover:text-on-navy transition-colors">
              Services
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-body text-body-sm text-on-navy">
              {service.title}
            </span>
          </nav>
        </Reveal>

        <div className="flex flex-col gap-4 max-w-3xl">
          <Reveal variant="fade-up" delay={100} duration={750}>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-navy text-balance">
              {service.title}
            </h1>
          </Reveal>
          <Reveal variant="fade-up" delay={200} duration={750}>
            <p className="font-body text-body-lg text-on-navy/90 text-pretty">
              {service.heroDescription}
            </p>
          </Reveal>
        </div>

        <Reveal variant="fade-up" delay={300} duration={750}>
          <div className="pt-2">
            <Link
              href={`/contact?service=${encodeURIComponent(service.slug)}`}
              className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-sm bg-accent text-on-accent font-label text-label-lg hover:brightness-95 transition-all duration-300 ease-out"
            >
              <span>Enquire about this service</span>
              <ArrowForwardIcon className="w-5 h-5 transition-transform duration-300 ease-out group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
