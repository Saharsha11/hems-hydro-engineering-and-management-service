import type { Metadata } from "next";
import { ContactBand } from "@/components/ContactBand";
import { ProjectsGrid } from "@/components/projects/ProjectsGrid";
import { ProjectsHeader } from "@/components/projects/ProjectsHeader";
import {
  DEFAULT_PORTFOLIO_PROJECTS,
  PROJECTS_CONTACT_BAND_CONTENT,
  PROJECT_FILTERS,
} from "@/data/projects";

export const metadata: Metadata = {
  title: "Projects — HEMS Hydro Engineering & Management Service",
  description:
    "Representative river-basin, dam safety, municipal water, and telemetry mandates delivered across Nepal since 2017.",
};

export default function ProjectsPage() {
  return (
    <>
      <ProjectsHeader totalCount={DEFAULT_PORTFOLIO_PROJECTS.length} />
      <ProjectsGrid
        projects={DEFAULT_PORTFOLIO_PROJECTS}
        filters={PROJECT_FILTERS}
      />
      <ContactBand content={PROJECTS_CONTACT_BAND_CONTENT} />
    </>
  );
}
