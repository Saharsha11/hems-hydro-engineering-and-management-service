import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactBand } from "@/components/ContactBand";
import { ProjectDetailHero } from "@/components/projects/detail/ProjectDetailHero";
import { ProjectGallerySection } from "@/components/projects/detail/ProjectGallerySection";
import { ProjectOverviewFacts } from "@/components/projects/detail/ProjectOverviewFacts";
import { ProjectPrevNextNav } from "@/components/projects/detail/ProjectPrevNextNav";
import { ProjectScopeSection } from "@/components/projects/detail/ProjectScopeSection";
import { PROJECTS_CONTACT_BAND_CONTENT } from "@/data/projects";
import {
  PROJECT_FULL_DETAILS,
  getProjectDetailBySlug,
} from "@/data/projectDetails";

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return PROJECT_FULL_DETAILS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = getProjectDetailBySlug(slug);
  if (!result) {
    return { title: "Project Not Found — HEMS" };
  }

  return {
    title: `${result.current.title} — HEMS Hydro Engineering & Management Service`,
    description: result.current.overviewParagraphs[0],
  };
}

export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const { slug } = await params;
  const result = getProjectDetailBySlug(slug);
  if (!result) {
    notFound();
  }

  const { current, prev, next } = result;

  return (
    <>
      <ProjectDetailHero project={current} />
      <ProjectOverviewFacts project={current} />
      <ProjectScopeSection groups={current.scopeGroups} />
      <ProjectGallerySection items={current.gallery} />
      <ProjectPrevNextNav prev={prev} next={next} />
      <ContactBand content={PROJECTS_CONTACT_BAND_CONTENT} />
    </>
  );
}
