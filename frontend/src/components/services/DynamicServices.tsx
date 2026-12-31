"use client";

import { useEffect, useState } from "react";
import { ContactBand } from "@/components/ContactBand";
import { ServicesDirectory } from "@/components/services/ServicesDirectory";
import { ServicesIntroHeader } from "@/components/services/ServicesIntroHeader";
import {
  DEFAULT_SERVICE_DETAILS,
  SERVICES_CONTACT_BAND_CONTENT,
  SERVICES_INTRO_CONTENT,
} from "@/data/services";
import { fetchPublicJson, resolveMediaUrl, type ApiService } from "@/lib/api";
import type { ServiceDetailItem } from "@/types/content";

export function DynamicServices() {
  const [services, setServices] = useState<ServiceDetailItem[]>(
    DEFAULT_SERVICE_DETAILS
  );

  useEffect(() => {
    let active = true;
    fetchPublicJson<ApiService[]>("/api/public/services/").then((list) => {
      if (!active || !list || list.length === 0) return;
      setServices(
        list.map((s) => ({
          slug: s.slug,
          category: "Engineering Service",
          navLabel: s.title,
          title: s.title,
          description: s.description,
          keyTasks: Array.isArray(s.key_tasks) ? s.key_tasks : [],
          image: resolveMediaUrl(s.image) || "/images/project_pumped_storage.avif",
          imageAlt: s.title,
          href: `/services/${s.slug}`,
        }))
      );
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <ServicesIntroHeader content={SERVICES_INTRO_CONTENT} />
      <ServicesDirectory services={services} />
      <ContactBand content={SERVICES_CONTACT_BAND_CONTENT} />
    </>
  );
}
