"use client";

import { useEffect, useState } from "react";
import { AboutSection } from "@/components/AboutSection";
import { ContactBand } from "@/components/ContactBand";
import { HeroSection } from "@/components/HeroSection";
import { ProjectsSection } from "@/components/ProjectsSection";
import { ServicesSection } from "@/components/ServicesSection";
import {
  ABOUT_CONTENT,
  CONTACT_BAND_CONTENT,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  HERO_CONTENT,
} from "@/data/home";
import {
  fetchPublicJson,
  resolveMediaUrl,
  type ApiProject,
  type ApiService,
  type PageSectionsMap,
} from "@/lib/api";
import type {
  AboutContent,
  ContactBandContent,
  HeroContent,
  ProjectItem,
  ServiceItem,
} from "@/types/content";

function parseMetricItem(raw: string): { value: string; label: string } {
  const parts = raw.split(/\s*[—–-]\s*/);
  if (parts.length >= 2) {
    return { value: parts[0].trim(), label: parts.slice(1).join(" — ").trim() };
  }
  return { value: raw.trim(), label: "" };
}

export function DynamicHome() {
  const [hero, setHero] = useState<HeroContent>(HERO_CONTENT);
  const [about, setAbout] = useState<AboutContent>(ABOUT_CONTENT);
  const [ctaBand, setCtaBand] = useState<ContactBandContent>(CONTACT_BAND_CONTENT);
  const [metrics, setMetrics] = useState<{ value: string; label: string }[]>([]);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [projects, setProjects] = useState<ProjectItem[]>(DEFAULT_PROJECTS);

  useEffect(() => {
    let active = true;

    Promise.all([
      fetchPublicJson<PageSectionsMap>("/api/public/pages/home/"),
      fetchPublicJson<ApiService[]>("/api/public/services/"),
      fetchPublicJson<ApiProject[]>("/api/public/projects/?featured=true"),
    ]).then(([sections, apiServices, apiProjects]) => {
      if (!active) return;

      if (sections?.hero) {
        const h = sections.hero;
        setHero((prev) => ({
          ...prev,
          headline: h.headline?.trim() || prev.headline,
          description: h.subheadline?.trim() || prev.description,
          ctaLabel: h.cta_label?.trim() || prev.ctaLabel,
          image: resolveMediaUrl(h.image?.trim()) || prev.image,
        }));
      }

      if (sections?.about) {
        const a = sections.about;
        setAbout((prev) => ({
          ...prev,
          headline: a.headline?.trim() || prev.headline,
          description: a.description?.trim() || prev.description,
          ctaLabel: a.cta_label?.trim() || prev.ctaLabel,
          image: resolveMediaUrl(a.image?.trim()) || prev.image,
        }));
      }

      if (sections?.metrics) {
        const parsed = ["stat_1", "stat_2", "stat_3", "stat_4"]
          .map((key) => sections.metrics[key]?.trim() || "")
          .filter(Boolean)
          .map(parseMetricItem);
        setMetrics(parsed);
      }

      if (sections?.cta_band) {
        const c = sections.cta_band;
        setCtaBand((prev) => ({
          ...prev,
          headline: c.heading?.trim() || prev.headline,
          description: c.copy?.trim() || prev.description,
        }));
      }

      if (apiServices && apiServices.length > 0) {
        setServices(
          apiServices.slice(0, 6).map((s) => ({
            slug: s.slug,
            title: s.title,
            description: s.description,
            image: resolveMediaUrl(s.image) || "/images/project_pumped_storage.avif",
            imageAlt: s.title,
            href: `/services/${s.slug}`,
          }))
        );
      }

      if (apiProjects && apiProjects.length > 0) {
        setProjects(
          apiProjects.slice(0, 4).map((p) => ({
            slug: p.slug,
            title: p.title,
            location: p.location,
            image:
              resolveMediaUrl(p.cover_image) ||
              "/images/project_spillway_weir.avif",
            imageAlt: p.title,
            isFeatured: p.is_featured,
            href: `/projects/${p.slug}`,
          }))
        );
      }
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <HeroSection content={hero} />
      {metrics.length > 0 && (
        <section className="bg-navy text-on-navy border-b border-on-navy/15">
          <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {metrics.map((item, idx) => (
              <div
                key={`${item.value}-${idx}`}
                className="flex flex-col gap-1 border-l-2 border-accent pl-4"
              >
                <span className="font-display text-headline-md text-on-navy tabular-nums">
                  {item.value}
                </span>
                {item.label && (
                  <span className="font-body text-body-sm text-on-navy/80">
                    {item.label}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
      <AboutSection content={about} />
      <ServicesSection services={services} />
      <ProjectsSection projects={projects} />
      <ContactBand content={ctaBand} />
    </>
  );
}
