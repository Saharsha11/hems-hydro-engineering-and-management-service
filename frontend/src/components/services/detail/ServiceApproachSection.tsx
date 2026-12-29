import { Reveal } from "@/components/Reveal";
import type { ServiceApproachStep } from "@/types/content";

interface ServiceApproachSectionProps {
  steps: ServiceApproachStep[];
}

export function ServiceApproachSection({ steps }: ServiceApproachSectionProps) {
  if (steps.length === 0) return null;

  return (
    <section className="bg-background py-20 border-b border-outline-variant overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 flex flex-col gap-10">
        <Reveal variant="fade-up" duration={700}>
          <div className="flex flex-col gap-2 max-w-2xl text-left">
            <span className="font-label text-label-md text-primary uppercase tracking-wide">
              Our Approach
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
              From Basin Study to Commissioning
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {steps.map((step, index) => (
            <Reveal
              key={step.number}
              variant="fade-up"
              delay={index * 110}
              duration={700}
            >
              <div
                className={`border-t-2 pt-5 flex flex-col gap-2 transition-colors duration-300 hover:border-primary ${
                  index === 0 ? "border-primary" : "border-outline"
                }`}
              >
                <span className="font-headline text-headline-sm text-primary tabular-nums">
                  {step.number}
                </span>
                <h3 className="font-title text-title-md text-navy">
                  {step.title}
                </h3>
                <p className="font-body text-body-sm text-body-text">
                  {step.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
