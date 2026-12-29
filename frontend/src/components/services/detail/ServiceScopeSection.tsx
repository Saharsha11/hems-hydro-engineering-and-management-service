import { CheckCircleIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import type { ServiceDeliverable } from "@/types/content";

interface ServiceScopeSectionProps {
  deliverables: ServiceDeliverable[];
}

export function ServiceScopeSection({ deliverables }: ServiceScopeSectionProps) {
  if (deliverables.length === 0) return null;

  const mid = Math.ceil(deliverables.length / 2);
  const leftColumn = deliverables.slice(0, mid);
  const rightColumn = deliverables.slice(mid);

  return (
    <section className="bg-soft-background py-20 border-b border-outline-variant overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 flex flex-col gap-10">
        <Reveal variant="fade-up" duration={700}>
          <div className="flex flex-col gap-2 max-w-2xl text-left">
            <span className="font-label text-label-md text-primary uppercase tracking-wide">
              Scope of Work
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
              Core Engineering Deliverables
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12">
          <Reveal variant="fade-right" duration={750}>
            <div className="flex flex-col divide-y divide-outline-variant border-y border-outline-variant">
              {leftColumn.map((item) => (
                <div key={item.title} className="py-5 flex items-start gap-3">
                  <CheckCircleIcon className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                  <div className="flex flex-col gap-1">
                    <h3 className="font-title text-title-md text-navy">
                      {item.title}
                    </h3>
                    <p className="font-body text-body-sm text-body-text">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal variant="fade-left" delay={120} duration={750}>
            <div className="flex flex-col divide-y divide-outline-variant border-b md:border-t border-outline-variant">
              {rightColumn.map((item) => (
                <div key={item.title} className="py-5 flex items-start gap-3">
                  <CheckCircleIcon className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                  <div className="flex flex-col gap-1">
                    <h3 className="font-title text-title-md text-navy">
                      {item.title}
                    </h3>
                    <p className="font-body text-body-sm text-body-text">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
