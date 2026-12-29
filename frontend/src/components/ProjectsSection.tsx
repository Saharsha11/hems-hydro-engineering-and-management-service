import Link from "next/link";
import { ChevronRightIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import type { ProjectItem } from "@/types/content";

interface ProjectsSectionProps {
  projects: ProjectItem[];
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  if (projects.length === 0) return null;

  const featured = projects.find((project) => project.isFeatured) ?? projects[0];
  const secondary = projects
    .filter((project) => project.slug !== featured.slug)
    .slice(0, 2);

  return (
    <section className="bg-soft-background py-24 border-b border-outline-variant overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 flex flex-col gap-10">
        <Reveal variant="fade-up" duration={700}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex flex-col gap-2 text-left">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
                Selected Projects
              </h2>
              <p className="font-body text-body-lg text-body-text">
                Representative hydropower, spillway, and water infrastructure
                engagements across Nepal.
              </p>
            </div>
            <Link
              href="/projects"
              className="group inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:text-primary-hover transition-colors duration-300"
            >
              <span>View All Projects</span>
              <ChevronRightIcon className="w-5 h-5 transition-transform duration-300 ease-out group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <Reveal variant="zoom-in" duration={800} className="lg:col-span-12">
            <figure className="group flex flex-col gap-3">
              <Link
                href={featured.href ?? "/projects"}
                className="block overflow-hidden rounded-sm border border-outline-variant bg-background transition-shadow duration-500 ease-out group-hover:shadow-lg group-hover:shadow-navy/10"
              >
                <img
                  src={featured.image}
                  alt={featured.imageAlt}
                  className="w-full h-80 lg:h-[440px] object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </Link>
              <figcaption className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 pt-1">
                <span className="font-title text-title-md text-navy transition-colors duration-300 group-hover:text-primary">
                  {featured.title}
                </span>
                <span className="font-body text-body-sm text-muted-text">
                  {featured.location}
                </span>
              </figcaption>
            </figure>
          </Reveal>

          {secondary.map((project, index) => (
            <Reveal
              key={project.slug}
              variant="fade-up"
              delay={index * 150}
              duration={750}
              className="lg:col-span-6"
            >
              <figure className="group flex flex-col gap-3">
                <Link
                  href={project.href ?? "/projects"}
                  className="block overflow-hidden rounded-sm border border-outline-variant bg-background transition-shadow duration-500 ease-out group-hover:shadow-lg group-hover:shadow-navy/10"
                >
                  <img
                    src={project.image}
                    alt={project.imageAlt}
                    className="w-full h-64 object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </Link>
                <figcaption className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 pt-1">
                  <span className="font-title text-title-md text-navy transition-colors duration-300 group-hover:text-primary">
                    {project.title}
                  </span>
                  <span className="font-body text-body-sm text-muted-text">
                    {project.location}
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
