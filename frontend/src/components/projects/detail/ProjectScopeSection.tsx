import { CheckIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import type { ProjectScopeGroup } from "@/types/content";

interface ProjectScopeSectionProps {
  groups: ProjectScopeGroup[];
}

export function ProjectScopeSection({ groups }: ProjectScopeSectionProps) {
  if (groups.length === 0) return null;

  return (
    <section className="bg-soft-background py-20 border-b border-outline-variant overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 flex flex-col gap-10">
        <Reveal variant="fade-up" duration={700}>
          <div className="flex flex-col gap-2 text-left max-w-2xl">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
              Scope of Work
            </h2>
            <p className="font-body text-body-md text-body-text">
              Technical deliverables executed by HEMS across hydrology,
              structural design, and site supervision.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {groups.map((group, index) => (
            <Reveal
              key={group.title}
              variant="fade-up"
              delay={index * 120}
              duration={750}
            >
              <div className="border-t-2 border-navy pt-6 flex flex-col gap-3 text-left transition-colors duration-300 hover:border-primary">
                <span className="font-label text-label-sm text-primary uppercase tracking-wide">
                  {group.eyebrow}
                </span>
                <h3 className="font-title text-title-md text-navy">
                  {group.title}
                </h3>
                <ul className="flex flex-col gap-2">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 font-body text-body-sm text-body-text"
                    >
                      <CheckIcon className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
