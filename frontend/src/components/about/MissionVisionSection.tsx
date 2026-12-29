import { CompassIcon, TargetIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import type { MissionVisionContent } from "@/types/content";

interface MissionVisionSectionProps {
  content: MissionVisionContent;
}

export function MissionVisionSection({ content }: MissionVisionSectionProps) {
  return (
    <section className="bg-soft-background py-20 border-b border-outline-variant overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
        <Reveal variant="fade-right" duration={750} className="h-full">
          <div className="h-full bg-navy contour-bg-navy text-on-navy rounded-sm p-10 lg:p-12 flex flex-col justify-between gap-8 text-left border border-navy transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-xl hover:shadow-navy/15">
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between gap-4">
                <span className="font-label text-label-md text-accent uppercase tracking-wide">
                  {content.mission.eyebrow}
                </span>
                <TargetIcon className="w-6 h-6 text-accent shrink-0" />
              </div>
              <div className="w-12 h-1 bg-accent" aria-hidden="true" />
              <p className="font-headline text-headline-md text-on-navy text-pretty">
                {content.mission.statement}
              </p>
            </div>
            <p className="font-body text-body-md text-on-navy/80 border-t border-on-navy/15 pt-5">
              {content.mission.footnote}
            </p>
          </div>
        </Reveal>

        <Reveal variant="fade-left" delay={140} duration={750} className="h-full">
          <div className="h-full bg-background text-body-text rounded-sm p-10 lg:p-12 flex flex-col justify-between gap-8 text-left border border-outline-variant transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-xl hover:shadow-navy/10 hover:border-primary/40">
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between gap-4">
                <span className="font-label text-label-md text-primary uppercase tracking-wide">
                  {content.vision.eyebrow}
                </span>
                <CompassIcon className="w-6 h-6 text-primary shrink-0" />
              </div>
              <div className="w-12 h-1 bg-primary" aria-hidden="true" />
              <p className="font-headline text-headline-md text-navy text-pretty">
                {content.vision.statement}
              </p>
            </div>
            <p className="font-body text-body-md text-muted-text border-t border-outline-variant pt-5">
              {content.vision.footnote}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
