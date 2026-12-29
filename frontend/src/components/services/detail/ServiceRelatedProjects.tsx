import Link from "next/link";
import { ArrowForwardIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import type { ServiceRelatedProject } from "@/types/content";

interface ServiceRelatedProjectsProps {
  projects: ServiceRelatedProject[];
}

export function ServiceRelatedProjects({ projects }: ServiceRelatedProjectsProps) {
  if (projects.length === 0) return null;

  const [featured, ...rest] = projects;

  return (
    <section className="bg-background py-20 border-b border-outline-variant overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 flex flex-col gap-10">
        <Reveal variant="fade-up" duration={700}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex flex-col gap-2 text-left">
              <span className="font-label text-label-md text-primary uppercase tracking-wide">
                Track Record
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
                Related Hydropower Projects
              </h2>
            </div>
            <Link
              href="/projects"
              className="group inline-flex items-center gap-1.5 font-label text-label-md text-primary hover:text-primary-hover transition-colors duration-300"
            >
              <span>View all projects</span>
              <ArrowForwardIcon className="w-[18px] h-[18px] transition-transform duration-300 ease-out group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <Reveal variant="zoom-in" duration={800} className="lg:col-span-7">
            <Link
              href="/projects"
              className="group h-full border border-outline-variant rounded-sm bg-background overflow-hidden flex flex-col transition-all duration-500 ease-out hover:border-primary hover:shadow-lg hover:shadow-navy/10"
            >
              <div className="overflow-hidden">
                <img
                  src={featured.image}
                  alt={featured.imageAlt}
                  className="w-full aspect-[16/10] object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6 flex flex-col gap-2">
                <span className="font-label text-label-sm text-primary uppercase tracking-wide">
                  {featured.region}
                </span>
                <h3 className="font-headline text-headline-md text-navy group-hover:text-primary transition-colors duration-300">
                  {featured.title}
                </h3>
                {featured.summary && (
                  <p className="font-body text-body-md text-body-text">
                    {featured.summary}
                  </p>
                )}
              </div>
            </Link>
          </Reveal>

          <div className="lg:col-span-5 flex flex-col gap-6">
            {rest.slice(0, 2).map((project, index) => (
              <Reveal
                key={project.slug}
                variant="fade-up"
                delay={140 + index * 120}
                duration={750}
              >
                <Link
                  href="/projects"
                  className="group border border-outline-variant rounded-sm bg-background overflow-hidden flex flex-col sm:flex-row lg:flex-col transition-all duration-500 ease-out hover:border-primary hover:shadow-lg hover:shadow-navy/10"
                >
                  <div className="w-full sm:w-44 lg:w-full overflow-hidden shrink-0">
                    <img
                      src={project.image}
                      alt={project.imageAlt}
                      className="w-full aspect-[16/9] object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="p-5 flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-primary uppercase tracking-wide">
                      {project.region}
                    </span>
                    <h3 className="font-title text-title-md text-navy group-hover:text-primary transition-colors duration-300">
                      {project.title}
                    </h3>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
