"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowForwardIcon, CheckIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import type { ServiceDetailItem } from "@/types/content";

interface ServicesDirectoryProps {
  services: ServiceDetailItem[];
}

export function ServicesDirectory({ services }: ServicesDirectoryProps) {
  const [activeSlug, setActiveSlug] = useState(services[0]?.slug ?? "");

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined" || services.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSlug(entry.target.id);
          }
        }
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0.01 }
    );

    const elements = services
      .map((service) => document.getElementById(service.slug))
      .filter((el): el is HTMLElement => el !== null);

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [services]);

  if (services.length === 0) return null;

  return (
    <section className="bg-background py-16 lg:py-20 border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <aside
          className="lg:col-span-3 lg:sticky lg:top-28 self-start border-t-2 border-navy pt-5"
          aria-label="Service index"
        >
          <span className="font-label text-label-sm text-muted-text uppercase tracking-wide block mb-4">
            Disciplines
          </span>
          <nav className="flex flex-row lg:flex-col flex-wrap gap-2 lg:gap-1">
            {services.map((service) => {
              const isActive = service.slug === activeSlug;
              return (
                <a
                  key={service.slug}
                  href={`#${service.slug}`}
                  onClick={() => setActiveSlug(service.slug)}
                  className={`block py-2 px-3 rounded-sm border-l-2 transition-all duration-300 ease-out ${
                    isActive
                      ? "border-primary bg-soft-background font-label text-label-md text-navy"
                      : "border-transparent font-body text-body-md text-body-text hover:text-primary hover:bg-soft-background"
                  }`}
                >
                  {service.navLabel}
                </a>
              );
            })}
          </nav>
        </aside>

        <div className="lg:col-span-9 flex flex-col divide-y divide-outline-variant">
          {services.map((service, index) => {
            const isReversed = index % 2 === 1;
            const isFirst = index === 0;
            const isLast = index === services.length - 1;
            const paddingClass = isFirst
              ? "pb-16"
              : isLast
                ? "pt-16"
                : "py-16";

            return (
              <article
                key={service.slug}
                id={service.slug}
                className={`scroll-mt-28 ${paddingClass} grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-center`}
              >
                <Reveal
                  variant={isReversed ? "fade-left" : "fade-right"}
                  duration={750}
                  className={`md:col-span-6 ${isReversed ? "md:order-2" : ""}`}
                >
                  <div className="overflow-hidden rounded-sm border border-outline-variant transition-shadow duration-500 ease-out hover:shadow-lg hover:shadow-navy/10">
                    <img
                      src={service.image}
                      alt={service.imageAlt}
                      className="w-full aspect-[4/3] object-cover transition-transform duration-700 ease-out hover:scale-[1.04]"
                    />
                  </div>
                </Reveal>

                <Reveal
                  variant={isReversed ? "fade-right" : "fade-left"}
                  delay={120}
                  duration={750}
                  className={`md:col-span-6 ${isReversed ? "md:order-1" : ""}`}
                >
                  <div className="flex flex-col gap-4 text-left">
                    <span className="font-label text-label-sm text-primary uppercase tracking-wide">
                      {service.category}
                    </span>
                    <h2 className="font-headline text-headline-md text-navy text-balance">
                      {service.title}
                    </h2>
                    <p className="font-body text-body-md text-body-text text-pretty">
                      {service.description}
                    </p>

                    {service.keyTasks.length > 0 && (
                      <div className="border-t border-outline-variant pt-4 flex flex-col gap-2">
                        <span className="font-label text-label-sm text-navy uppercase tracking-wide">
                          Key Tasks
                        </span>
                        <ul className="flex flex-col gap-1.5">
                          {service.keyTasks.map((task) => (
                            <li
                              key={task}
                              className="flex items-start gap-2 font-body text-body-sm text-body-text"
                            >
                              <CheckIcon className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                              <span>{task}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="pt-1 flex flex-wrap items-center gap-6">
                      <Link
                        href={`/services/${encodeURIComponent(service.slug)}`}
                        className="group inline-flex items-center gap-1.5 font-label text-label-md text-primary hover:text-primary-hover transition-colors duration-300"
                      >
                        <span>View Service Details</span>
                        <ArrowForwardIcon className="w-[18px] h-[18px] transition-transform duration-300 ease-out group-hover:translate-x-1" />
                      </Link>
                      <Link
                        href={`/contact?service=${encodeURIComponent(service.slug)}`}
                        className="font-label text-label-md text-muted-text hover:text-primary transition-colors duration-300"
                      >
                        Enquire
                      </Link>
                    </div>
                  </div>
                </Reveal>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
