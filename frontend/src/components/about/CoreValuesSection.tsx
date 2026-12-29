import {
  EngineeringIcon,
  RulerIcon,
  ShieldCheckIcon,
  WaterWaveIcon,
} from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import type { CoreValueIcon, CoreValueItem } from "@/types/content";

interface CoreValuesSectionProps {
  values: CoreValueItem[];
}

function ValueIcon({ icon }: { icon: CoreValueIcon }) {
  switch (icon) {
    case "precision":
      return <RulerIcon className="w-5 h-5 text-primary shrink-0" />;
    case "integrity":
      return <ShieldCheckIcon className="w-5 h-5 text-primary shrink-0" />;
    case "stewardship":
      return <WaterWaveIcon className="w-5 h-5 text-primary shrink-0" />;
    case "craft":
      return <EngineeringIcon className="w-5 h-5 text-primary shrink-0" />;
  }
}

export function CoreValuesSection({ values }: CoreValuesSectionProps) {
  return (
    <section className="bg-background py-24 border-b border-outline-variant overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 flex flex-col gap-10">
        <Reveal variant="fade-up" duration={700}>
          <div className="max-w-2xl flex flex-col gap-2 text-left">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
              Core Values
            </h2>
            <p className="font-body text-body-md text-body-text">
              The engineering principles that guide every field investigation,
              calculation, and design review.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {values.map((item, index) => (
            <Reveal
              key={item.number}
              variant="fade-up"
              delay={index * 110}
              duration={700}
              className="h-full"
            >
              <article className="h-full bg-soft-background border border-outline-variant border-t-4 border-t-navy rounded-sm p-7 flex flex-col justify-between gap-6 text-left transition-all duration-500 ease-out hover:-translate-y-1.5 hover:shadow-lg hover:shadow-navy/10 hover:border-t-primary">
                <div className="flex flex-col gap-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-primary uppercase tracking-wide">
                      {item.number} · {item.label}
                    </span>
                    <ValueIcon icon={item.icon} />
                  </div>
                  <div className="w-8 h-0.5 bg-primary" aria-hidden="true" />
                  <h3 className="font-title text-title-md text-navy">
                    {item.title}
                  </h3>
                  <p className="font-body text-body-md text-body-text">
                    {item.description}
                  </p>
                </div>
                <span className="font-body text-body-sm text-muted-text border-t border-outline-variant pt-4">
                  {item.footnote}
                </span>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
