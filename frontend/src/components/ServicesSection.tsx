"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowForwardIcon, ChevronRightIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import type { ServiceItem } from "@/types/content";

interface ServicesSectionProps {
  services: ServiceItem[];
}

export function ServicesSection({ services }: ServicesSectionProps) {
  const [activeSlug, setActiveSlug] = useState(services[0]?.slug ?? "");
  const activeService =
    services.find((service) => service.slug === activeSlug) ?? services[0];

  if (!activeService) return null;

  return (
    <section className="bg-background py-24 border-b border-outline-variant overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <Reveal variant="fade-up" duration={700} className="lg:col-span-5">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
                  Engineering Services
                </h2>
                <p className="font-body text-body-md text-body-text">
                  Select a discipline to inspect technical scope and field
                  capability.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Engineering services"
                className="flex flex-col divide-y divide-outline-variant border-y border-outline-variant"
              >
                {services.map((service) => {
                  const isActive = service.slug === activeService.slug;
                  return (
                    <button
                      key={service.slug}
                      type="button"
                      role="tab"
                      id={`tab-${service.slug}`}
                      aria-selected={isActive}
                      aria-controls={`panel-${service.slug}`}
                      onClick={() => setActiveSlug(service.slug)}
                      className={`group py-4 px-3 text-left flex items-center justify-between gap-4 border-l-4 transition-all duration-300 ease-out cursor-pointer ${
                        isActive
                          ? "border-primary bg-soft-background text-navy"
                          : "border-transparent text-body-text hover:text-navy hover:bg-soft-background"
                      }`}
                    >
                      <span className="font-title text-title-md">
                        {service.title}
                      </span>
                      <ChevronRightIcon
                        className={`w-5 h-5 shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-1 ${
                          isActive ? "text-primary" : "text-muted-text"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>

          <Reveal variant="zoom-in" delay={140} duration={750} className="lg:col-span-7">
            <div
              role="tabpanel"
              id={`panel-${activeService.slug}`}
              aria-labelledby={`tab-${activeService.slug}`}
              className="border border-outline-variant rounded-sm bg-soft-background p-6 transition-shadow duration-500 ease-out hover:shadow-md hover:shadow-navy/5"
            >
              <div key={activeService.slug} className="hems-panel-enter flex flex-col gap-5">
                <div className="overflow-hidden rounded-sm border border-outline-variant">
                  <img
                    src={activeService.image}
                    alt={activeService.imageAlt}
                    className="w-full h-72 lg:h-80 object-cover transition-transform duration-700 ease-out hover:scale-105"
                  />
                </div>
                <div className="flex flex-col gap-2.5 text-left">
                  <h3 className="font-headline text-headline-sm text-navy">
                    {activeService.title}
                  </h3>
                  <p className="font-body text-body-md text-body-text">
                    {activeService.description}
                  </p>
                  <div className="pt-2">
                    <Link
                      href={activeService.href ?? `/services/${encodeURIComponent(activeService.slug)}`}
                      className="group inline-flex items-center gap-1.5 font-label text-label-md text-primary hover:text-primary-hover transition-colors duration-300"
                    >
                      <span>View Full Service Scope</span>
                      <ArrowForwardIcon className="w-[18px] h-[18px] transition-transform duration-300 ease-out group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
