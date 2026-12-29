import Link from "next/link";
import { ArrowForwardIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import type { TeamMemberItem } from "@/types/content";

interface TeamSectionProps {
  members: TeamMemberItem[];
}

export function TeamSection({ members }: TeamSectionProps) {
  if (members.length === 0) return null;

  return (
    <section className="bg-soft-background py-24 border-b border-outline-variant overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 flex flex-col gap-12">
        <Reveal variant="fade-up" duration={700}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl flex flex-col gap-2 text-left">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
                Engineering Leadership
              </h2>
              <p className="font-body text-body-lg text-body-text">
                Principal engineers leading hydropower, hydrology, and dam safety
                mandates at HEMS.
              </p>
            </div>
            <Link
              href="/careers"
              className="group inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:text-primary-hover transition-colors duration-300"
            >
              <span>View Open Roles</span>
              <ArrowForwardIcon className="w-5 h-5 transition-transform duration-300 ease-out group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {members.map((member, index) => (
            <Reveal
              key={member.name}
              variant="fade-up"
              delay={index * 130}
              duration={750}
            >
              <article className="group flex flex-col gap-4">
                <div className="overflow-hidden rounded-sm border border-outline-variant transition-shadow duration-500 ease-out group-hover:shadow-lg group-hover:shadow-navy/10">
                  <img
                    src={member.photo}
                    alt={member.photoAlt}
                    className="w-full aspect-[3/4] object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex flex-col gap-0.5 text-left">
                  <h3 className="font-title text-title-md text-navy transition-colors duration-300 group-hover:text-primary">
                    {member.name}
                  </h3>
                  <p className="font-body text-body-sm text-muted-text">
                    {member.position}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
