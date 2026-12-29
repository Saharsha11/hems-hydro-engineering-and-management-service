import { Reveal } from "@/components/Reveal";
import type { CompanyStoryContent } from "@/types/content";

interface CompanyStorySectionProps {
  content: CompanyStoryContent;
}

export function CompanyStorySection({ content }: CompanyStorySectionProps) {
  return (
    <section className="bg-background py-24 border-b border-outline-variant overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <Reveal variant="fade-right" duration={750} className="lg:col-span-7">
          <div className="flex flex-col gap-8">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy text-balance">
              {content.headline}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
              {content.paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className="font-body text-body-md text-body-text text-pretty"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal variant="fade-left" delay={140} duration={750} className="lg:col-span-5">
          <div className="overflow-hidden rounded-sm border border-outline-variant">
            <img
              src={content.image}
              alt={content.imageAlt}
              className="w-full h-96 lg:h-[460px] object-cover transition-transform duration-700 ease-out hover:scale-105"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
