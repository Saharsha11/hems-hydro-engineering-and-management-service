import Link from "next/link";
import { ArrowBackIcon, ArrowForwardIcon } from "@/components/Icons";
import type { ProjectFullDetail } from "@/types/content";

interface ProjectPrevNextNavProps {
  prev: ProjectFullDetail;
  next: ProjectFullDetail;
}

export function ProjectPrevNextNav({ prev, next }: ProjectPrevNextNavProps) {
  return (
    <section
      className="bg-soft-background py-12 border-b border-outline-variant"
      aria-label="Adjacent projects"
    >
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          href={`/projects/${prev.slug}`}
          className="group bg-background border border-outline-variant rounded-sm p-6 flex items-center justify-between gap-4 hover:border-primary hover:shadow-md hover:shadow-navy/5 transition-all duration-300 ease-out"
        >
          <div className="flex flex-col gap-1 text-left">
            <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-primary uppercase tracking-wide">
              <ArrowBackIcon className="w-4 h-4 transition-transform duration-300 ease-out group-hover:-translate-x-1" />
              <span>Previous Project</span>
            </span>
            <span className="font-title text-title-md text-navy group-hover:text-primary transition-colors duration-300">
              {prev.title}
            </span>
            <span className="font-body text-body-sm text-muted-text">
              {prev.location}
            </span>
          </div>
        </Link>

        <Link
          href={`/projects/${next.slug}`}
          className="group bg-background border border-outline-variant rounded-sm p-6 flex items-center justify-end gap-4 hover:border-primary hover:shadow-md hover:shadow-navy/5 transition-all duration-300 ease-out"
        >
          <div className="flex flex-col gap-1 text-right">
            <span className="inline-flex items-center justify-end gap-1.5 font-label text-label-sm text-primary uppercase tracking-wide">
              <span>Next Project</span>
              <ArrowForwardIcon className="w-4 h-4 transition-transform duration-300 ease-out group-hover:translate-x-1" />
            </span>
            <span className="font-title text-title-md text-navy group-hover:text-primary transition-colors duration-300">
              {next.title}
            </span>
            <span className="font-body text-body-sm text-muted-text">
              {next.location}
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}
