import Link from "next/link";
import { ArrowBackIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import type { ProjectFullDetail } from "@/types/content";

interface ProjectDetailHeroProps {
  project: ProjectFullDetail;
}

export function ProjectDetailHero({ project }: ProjectDetailHeroProps) {
  return (
    <section className="relative bg-navy overflow-hidden">
      <img
        src={project.heroImage}
        alt={project.heroImageAlt}
        className="w-full h-[420px] lg:h-[500px] object-cover"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(20, 37, 74, 0.25) 0%, rgba(20, 37, 74, 0.65) 55%, rgba(20, 37, 74, 0.94) 100%)",
        }}
        aria-hidden="true"
      />
      <div className="absolute inset-0 flex flex-col justify-between max-w-7xl mx-auto px-6 py-8 lg:py-12">
        <Reveal variant="fade-up" duration={600}>
          <Link
            href="/projects"
            className="group inline-flex items-center gap-2 font-label text-label-md text-on-navy hover:text-accent transition-colors duration-300"
          >
            <ArrowBackIcon className="w-[18px] h-[18px] transition-transform duration-300 ease-out group-hover:-translate-x-1" />
            <span>Back to Projects</span>
          </Link>
        </Reveal>

        <div className="max-w-4xl flex flex-col gap-3 text-left">
          <Reveal variant="fade-up" delay={100} duration={700}>
            <span className="font-label text-label-md text-on-navy/90 uppercase tracking-wide">
              {project.categoryLabel}
            </span>
          </Reveal>
          <Reveal variant="fade-up" delay={200} duration={800}>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-navy text-balance">
              {project.title}
            </h1>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
