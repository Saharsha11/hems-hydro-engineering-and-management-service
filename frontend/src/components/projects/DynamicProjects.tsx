"use client";

import { useEffect, useState } from "react";
import { ContactBand } from "@/components/ContactBand";
import { ProjectsGrid } from "@/components/projects/ProjectsGrid";
import { ProjectsHeader } from "@/components/projects/ProjectsHeader";
import {
  DEFAULT_PORTFOLIO_PROJECTS,
  PROJECTS_CONTACT_BAND_CONTENT,
  PROJECT_FILTERS,
} from "@/data/projects";
import { fetchPublicJson, resolveMediaUrl, type ApiProject } from "@/lib/api";
import type { PortfolioProject, ProjectCategory } from "@/types/content";

function inferCategory(typeStr: string): ProjectCategory {
  const lower = typeStr.toLowerCase();
  if (lower.includes("water")) return "water-supply";
  if (lower.includes("scada") || lower.includes("telemetry")) return "scada";
  if (lower.includes("dam")) return "dam-safety";
  return "hydropower";
}

export function DynamicProjects() {
  const [projects, setProjects] = useState<PortfolioProject[]>(
    DEFAULT_PORTFOLIO_PROJECTS
  );

  useEffect(() => {
    let active = true;
    fetchPublicJson<ApiProject[]>("/api/public/projects/").then((list) => {
      if (!active || !list || list.length === 0) return;
      setProjects(
        list.map((p) => ({
          slug: p.slug,
          title: p.title,
          category: inferCategory(p.type || ""),
          categoryLabel: p.type || "Hydropower",
          statusLabel: p.status === "completed" ? "Completed" : "Ongoing",
          statusTone: p.status === "completed" ? "success" : "primary",
          location: p.location,
          scope: p.capacity || p.scope,
          image:
            resolveMediaUrl(p.cover_image) || "/images/project_spillway_weir.avif",
          imageAlt: p.title,
          isFeatured: p.is_featured,
          colSpan: p.is_featured ? "md:col-span-6 lg:col-span-8" : "md:col-span-6 lg:col-span-4",
        }))
      );
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <ProjectsHeader totalCount={projects.length} />
      <ProjectsGrid projects={projects} filters={PROJECT_FILTERS} />
      <ContactBand content={PROJECTS_CONTACT_BAND_CONTENT} />
    </>
  );
}
