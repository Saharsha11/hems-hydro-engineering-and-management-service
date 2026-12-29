import { Reveal } from "@/components/Reveal";
import type { ProjectFullDetail, ProjectStatusTone } from "@/types/content";

interface ProjectOverviewFactsProps {
  project: ProjectFullDetail;
}

const STATUS_STYLES: Record<ProjectStatusTone, string> = {
  success: "bg-success-container text-on-success-container",
  primary: "bg-primary-tint text-primary",
  warning: "bg-warning-container text-on-warning-container",
};

export function ProjectOverviewFacts({ project }: ProjectOverviewFactsProps) {
  return (
    <section className="bg-background py-20 border-b border-outline-variant overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <Reveal variant="fade-right" duration={750} className="lg:col-span-7">
          <div className="flex flex-col gap-6 text-left">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy text-balance">
              Project Overview
            </h2>
            {project.overviewParagraphs.map((paragraph, index) => (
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

        <Reveal variant="fade-left" delay={120} duration={750} className="lg:col-span-5">
          <aside
            className="bg-soft-background border border-outline-variant border-t-4 border-t-navy rounded-sm p-8"
            aria-label="Project specifications"
          >
            <h3 className="font-title text-title-md text-navy mb-6">
              Project Facts
            </h3>
            <dl className="divide-y divide-outline-variant">
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <dt className="font-label text-label-md text-muted-text">
                  Location
                </dt>
                <dd className="font-body text-body-md text-navy text-right">
                  {project.location}
                </dd>
              </div>
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <dt className="font-label text-label-md text-muted-text">
                  Client
                </dt>
                <dd className="font-body text-body-md text-navy text-right">
                  {project.client}
                </dd>
              </div>
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <dt className="font-label text-label-md text-muted-text">
                  Capacity
                </dt>
                <dd className="font-body text-body-md text-navy text-right tabular-nums">
                  {project.capacity}
                </dd>
              </div>
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <dt className="font-label text-label-md text-muted-text">
                  Year
                </dt>
                <dd className="font-body text-body-md text-navy text-right tabular-nums">
                  {project.year}
                </dd>
              </div>
              <div className="pt-3.5 flex items-center justify-between gap-4">
                <dt className="font-label text-label-md text-muted-text">
                  Status
                </dt>
                <dd>
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-sm font-label text-label-sm ${STATUS_STYLES[project.statusTone]}`}
                  >
                    {project.statusLabel}
                  </span>
                </dd>
              </div>
            </dl>
          </aside>
        </Reveal>
      </div>
    </section>
  );
}
