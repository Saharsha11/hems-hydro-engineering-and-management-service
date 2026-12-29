import Link from "next/link";
import { ArrowForwardIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import type { ServiceFullDetail, SiteInfo } from "@/types/content";

interface ServiceDetailOverviewProps {
  service: ServiceFullDetail;
  allServices: ServiceFullDetail[];
  siteInfo: SiteInfo;
}

export function ServiceDetailOverview({
  service,
  allServices,
  siteInfo,
}: ServiceDetailOverviewProps) {
  const telHref = `tel:${siteInfo.phone.replace(/[^+\d]/g, "")}`;

  return (
    <section className="bg-background py-20 border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <Reveal variant="fade-right" duration={750} className="lg:col-span-8">
          <div className="flex flex-col gap-6 text-left">
            <span className="font-label text-label-md text-primary uppercase tracking-wide">
              Service Overview
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy text-balance">
              {service.overviewHeadline}
            </h2>
            {service.overviewParagraphs.map((paragraph, index) => (
              <p
                key={index}
                className={
                  index === 0
                    ? "font-body text-body-lg text-body-text text-pretty"
                    : "font-body text-body-md text-body-text text-pretty"
                }
              >
                {paragraph}
              </p>
            ))}
          </div>
        </Reveal>

        <aside className="lg:col-span-4 lg:sticky lg:top-28 self-start flex flex-col gap-6">
          <Reveal variant="fade-left" delay={100} duration={750}>
            <div className="border border-outline-variant rounded-sm bg-background p-5 flex flex-col gap-3">
              <span className="font-label text-label-sm text-muted-text uppercase tracking-wide">
                All Engineering Services
              </span>
              <nav
                aria-label="All services"
                className="flex flex-col divide-y divide-outline-variant border-t border-outline-variant"
              >
                {allServices.map((item) => {
                  const isActive = item.slug === service.slug;
                  return (
                    <Link
                      key={item.slug}
                      href={`/services/${item.slug}`}
                      aria-current={isActive ? "page" : undefined}
                      className={`group py-2.5 px-3 -mx-1 rounded-sm border-l-2 transition-all duration-300 ease-out flex items-center justify-between gap-2 ${
                        isActive
                          ? "border-primary bg-soft-background font-label text-label-md text-navy"
                          : "border-transparent font-body text-body-md text-body-text hover:text-primary hover:bg-soft-background"
                      }`}
                    >
                      <span>{item.navLabel}</span>
                      {isActive && (
                        <ArrowForwardIcon className="w-[18px] h-[18px] text-primary shrink-0" />
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </Reveal>

          <Reveal variant="fade-left" delay={200} duration={750}>
            <div className="border border-outline-variant rounded-sm bg-soft-background p-5 flex flex-col gap-3 transition-shadow duration-500 ease-out hover:shadow-md hover:shadow-navy/5">
              <span className="font-label text-label-sm text-primary uppercase tracking-wide">
                Direct Desk
              </span>
              <h3 className="font-title text-title-md text-navy">
                Discuss Your Project
              </h3>
              <p className="font-body text-body-sm text-body-text">
                {service.directDeskNote}
              </p>
              <div className="flex flex-col gap-1.5 pt-1 border-t border-outline-variant">
                <a
                  href={telHref}
                  className="font-label text-label-md text-navy hover:text-primary tabular-nums transition-colors"
                >
                  {siteInfo.phone}
                </a>
                <a
                  href={`mailto:${siteInfo.email}`}
                  className="font-body text-body-sm text-body-text hover:text-primary transition-colors"
                >
                  {siteInfo.email}
                </a>
              </div>
              <Link
                href={`/contact?service=${encodeURIComponent(service.slug)}`}
                className="group mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors duration-300"
              >
                <span>Request Proposal</span>
                <ArrowForwardIcon className="w-[18px] h-[18px] transition-transform duration-300 ease-out group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </aside>
      </div>
    </section>
  );
}
