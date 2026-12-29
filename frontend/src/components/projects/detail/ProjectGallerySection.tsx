import { Reveal } from "@/components/Reveal";
import type { ProjectGalleryItem } from "@/types/content";

interface ProjectGallerySectionProps {
  items: ProjectGalleryItem[];
}

export function ProjectGallerySection({ items }: ProjectGallerySectionProps) {
  if (items.length === 0) return null;

  return (
    <section className="bg-background py-20 border-b border-outline-variant overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 flex flex-col gap-10">
        <Reveal variant="fade-up" duration={700}>
          <div className="flex flex-col gap-2 text-left">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
              Site &amp; Engineering Gallery
            </h2>
            <p className="font-body text-body-md text-body-text">
              Field photography from spillway testing, powerhouse alignment,
              design reviews, and control commissioning.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {items.map((item, index) => (
            <Reveal
              key={item.alt}
              variant={index % 2 === 0 ? "zoom-in" : "fade-up"}
              delay={(index % 2) * 120}
              duration={750}
              className={item.colSpan}
            >
              <figure className="group flex flex-col gap-3">
                <div className="overflow-hidden rounded-sm border border-outline-variant transition-shadow duration-500 ease-out group-hover:shadow-lg group-hover:shadow-navy/10">
                  <img
                    src={item.image}
                    alt={item.alt}
                    className="w-full h-72 lg:h-80 object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <figcaption className="font-body text-body-sm text-muted-text text-left">
                  {item.caption}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
