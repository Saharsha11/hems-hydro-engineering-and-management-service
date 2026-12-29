import { Reveal } from "@/components/Reveal";

interface ProjectsHeaderProps {
  totalCount: number;
}

export function ProjectsHeader({ totalCount }: ProjectsHeaderProps) {
  return (
    <section className="bg-soft-background contour-bg-light border-b border-outline-variant py-16 lg:py-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
        <Reveal variant="fade-up" duration={750} className="lg:col-span-8">
          <div className="flex flex-col gap-4 text-left">
            <span className="font-label text-label-md text-primary uppercase tracking-wide">
              Project Portfolio
            </span>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-navy text-balance">
              Selected Hydropower &amp; Water Projects
            </h1>
            <p className="font-body text-body-lg text-body-text max-w-2xl text-pretty">
              Representative river-basin, dam safety, municipal water, and
              telemetry mandates delivered across Nepal since 2017.
            </p>
          </div>
        </Reveal>
        <Reveal variant="fade-left" delay={140} duration={750} className="lg:col-span-4 flex lg:justify-end">
          <div className="border-l-2 border-primary pl-4 flex flex-col gap-0.5 text-left">
            <span className="font-title text-title-md text-navy tabular-nums">
              {totalCount} Featured Mandates
            </span>
            <span className="font-body text-body-sm text-muted-text">
              Gandaki, Koshi, Bagmati &amp; Karnali Basins
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
