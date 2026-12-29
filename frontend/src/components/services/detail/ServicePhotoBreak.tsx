import { Reveal } from "@/components/Reveal";
import type { ServicePhotoItem } from "@/types/content";

interface ServicePhotoBreakProps {
  photos: [ServicePhotoItem, ServicePhotoItem, ServicePhotoItem];
}

export function ServicePhotoBreak({ photos }: ServicePhotoBreakProps) {
  const [primary, secondaryOne, secondaryTwo] = photos;

  return (
    <section className="bg-soft-background py-20 border-b border-outline-variant overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 flex flex-col gap-8">
        <Reveal variant="fade-up" duration={700}>
          <div className="flex flex-col gap-2 text-left">
            <span className="font-label text-label-md text-primary uppercase tracking-wide">
              Field &amp; Studio
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
              Engineering in Practice
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <Reveal variant="zoom-in" duration={800} className="lg:col-span-7">
            <figure className="h-full flex flex-col gap-2.5 group">
              <div className="flex-1 min-h-[320px] overflow-hidden rounded-sm border border-outline-variant">
                <img
                  src={primary.image}
                  alt={primary.alt}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <figcaption className="font-body text-body-sm text-muted-text">
                {primary.caption}
              </figcaption>
            </figure>
          </Reveal>

          <div className="lg:col-span-5 flex flex-col gap-6">
            {[secondaryOne, secondaryTwo].map((item, index) => (
              <Reveal
                key={item.alt}
                variant="fade-left"
                delay={140 + index * 120}
                duration={750}
              >
                <figure className="flex flex-col gap-2 group">
                  <div className="overflow-hidden rounded-sm border border-outline-variant">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="w-full aspect-[16/9] object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <figcaption className="font-body text-body-sm text-muted-text">
                    {item.caption}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
