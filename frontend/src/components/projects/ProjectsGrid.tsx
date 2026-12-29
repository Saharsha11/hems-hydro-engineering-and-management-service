"use client";

import { useState } from "react";
import Link from "next/link";
import { LocationPinIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import type {
  PortfolioProject,
  ProjectCategory,
  ProjectStatusTone,
} from "@/types/content";

interface ProjectsGridProps {
  projects: PortfolioProject[];
  filters: { id: "all" | ProjectCategory; label: string }[];
}

const STATUS_STYLES: Record<ProjectStatusTone, string> = {
  success: "bg-success-container text-on-success-container",
  primary: "bg-primary-tint text-primary",
  warning: "bg-warning-container text-on-warning-container",
};

export function ProjectsGrid({ projects, filters }: ProjectsGridProps) {
  const [activeFilter, setActiveFilter] = useState<"all" | ProjectCategory>(
    "all"
  );

  const visibleProjects =
    activeFilter === "all"
      ? projects
      : projects.filter((project) => project.category === activeFilter);

  return (
    <section className="bg-background py-16 lg:py-20 border-b border-outline-variant overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 flex flex-col gap-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant">
          <div
            role="tablist"
            aria-label="Filter projects by type"
            className="flex flex-wrap items-center gap-6"
          >
            {filters.map((filter) => {
              const isActive = filter.id === activeFilter;
              return (
                <button
                  key={filter.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(filter.id)}
                  className={`pb-3.5 border-b-2 font-label text-label-md transition-colors duration-300 ease-out cursor-pointer ${
                    isActive
                      ? "border-primary text-navy"
                      : "border-transparent text-muted-text hover:text-primary"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
          <span className="font-body text-body-sm text-muted-text pb-3.5 tabular-nums">
            Showing {visibleProjects.length} project
            {visibleProjects.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          {visibleProjects.map((project, index) => {
            if (project.isFeatured) {
              return (
                <Reveal
                  key={`${activeFilter}-${project.slug}`}
                  variant="zoom-in"
                  duration={750}
                  className={project.colSpan}
                >
                  <article className="group h-full bg-navy text-on-navy rounded-sm border border-navy overflow-hidden flex flex-col justify-between transition-shadow duration-500 ease-out hover:shadow-xl hover:shadow-navy/15">
                    <Link href={`/projects/${project.slug}`} className="block h-full flex flex-col justify-between">
                      <div className="relative overflow-hidden h-72 sm:h-96 lg:h-[420px]">
                        <img
                          src={project.image}
                          alt={project.imageAlt}
                          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                        />
                        <div
                          className="absolute inset-0"
                          style={{
                            background:
                              "linear-gradient(180deg, rgba(20, 37, 74, 0.08) 30%, rgba(20, 37, 74, 0.92) 100%)",
                          }}
                          aria-hidden="true"
                        />
                        <div className="absolute top-5 left-5 flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-1 rounded-sm bg-accent text-on-accent font-label text-label-sm uppercase tracking-wide">
                            Featured Project
                          </span>
                          <span
                            className={`px-2.5 py-1 rounded-sm font-label text-label-sm ${STATUS_STYLES[project.statusTone]}`}
                          >
                            {project.statusLabel}
                          </span>
                        </div>
                        <div className="absolute bottom-5 left-6 right-6 flex flex-col gap-1.5 text-left">
                          <span className="font-label text-label-sm text-on-navy/90 uppercase tracking-wide">
                            {project.categoryLabel}
                          </span>
                          <h2 className="font-headline text-headline-md text-on-navy text-balance">
                            {project.title}
                          </h2>
                        </div>
                      </div>
                      <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-on-navy/15">
                        <div className="flex items-center gap-2 text-on-navy/85">
                          <LocationPinIcon className="w-[18px] h-[18px] text-accent shrink-0" />
                          <span className="font-body text-body-md">
                            {project.location}
                          </span>
                        </div>
                        {project.scope && (
                          <span className="font-body text-body-sm text-on-navy/75">
                            {project.scope}
                          </span>
                        )}
                      </div>
                    </Link>
                  </article>
                </Reveal>
              );
            }

            return (
              <Reveal
                key={`${activeFilter}-${project.slug}`}
                variant="fade-up"
                delay={Math.min(index, 3) * 100}
                duration={700}
                className={project.colSpan}
              >
                <article className="group h-full bg-background rounded-sm border border-outline-variant overflow-hidden flex flex-col justify-between transition-all duration-500 ease-out hover:border-primary/60 hover:shadow-lg hover:shadow-navy/10">
                  <Link href={`/projects/${project.slug}`} className="flex flex-col justify-between h-full">
                    <div
                      className={`relative overflow-hidden ${
                        project.colSpan.includes("lg:col-span-4")
                          ? "h-72 lg:h-[340px]"
                          : "h-64 lg:h-72"
                      }`}
                    >
                      <img
                        src={project.image}
                        alt={project.imageAlt}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between gap-4 text-left border-t border-outline-variant">
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-label text-label-sm text-primary uppercase tracking-wide">
                            {project.categoryLabel}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-sm font-label text-label-sm shrink-0 ${STATUS_STYLES[project.statusTone]}`}
                          >
                            {project.statusLabel}
                          </span>
                        </div>
                        <h2 className="font-title text-title-md text-navy text-balance transition-colors duration-300 group-hover:text-primary">
                          {project.title}
                        </h2>
                      </div>
                      <div className="flex items-center gap-1.5 text-muted-text border-t border-outline-variant pt-3">
                        <LocationPinIcon className="w-[17px] h-[17px] text-primary shrink-0" />
                        <span className="font-body text-body-sm">
                          {project.location}
                        </span>
                      </div>
                    </div>
                  </Link>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
