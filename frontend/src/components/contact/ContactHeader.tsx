import { Reveal } from "@/components/Reveal";

export function ContactHeader() {
  return (
    <section className="bg-soft-background contour-bg-light border-b border-outline-variant py-16 lg:py-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
        <Reveal variant="fade-up" duration={750} className="lg:col-span-8">
          <div className="flex flex-col gap-4 text-left">
            <span className="font-label text-label-md text-primary uppercase tracking-wide">
              Contact &amp; Enquiries
            </span>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-navy text-balance">
              Get in Touch with HEMS
            </h1>
            <p className="font-body text-body-lg text-body-text max-w-2xl text-pretty">
              Reach our Kathmandu Valley engineering office for project
              feasibility enquiries, dam safety reviews, or tender consultations.
            </p>
          </div>
        </Reveal>
        <Reveal variant="fade-left" delay={140} duration={750} className="lg:col-span-4 flex lg:justify-end">
          <div className="border-l-2 border-primary pl-4 flex flex-col gap-0.5 text-left">
            <span className="font-title text-title-md text-navy">
              Response SLA
            </span>
            <span className="font-body text-body-sm text-muted-text">
              Within 1 business day (Sun–Fri)
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
