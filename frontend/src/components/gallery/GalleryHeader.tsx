import { Reveal } from "@/components/Reveal";

export function GalleryHeader() {
  return (
    <section className="bg-soft-background contour-bg-light border-b border-outline-variant py-16 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <Reveal variant="fade-up" duration={750}>
          <div className="flex flex-col gap-3 max-w-3xl text-left">
            <span className="font-label text-label-md text-primary uppercase tracking-wider">
              Photo Archive
            </span>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-navy text-balance">
              Fieldwork, Projects &amp; Studio Albums
            </h1>
            <p className="font-body text-body-lg text-body-text max-w-2xl text-pretty">
              Visual documentation from hydropower headworks inspections, dam
              safety audits, technical training workshops, and river-basin
              surveys across Nepal.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
