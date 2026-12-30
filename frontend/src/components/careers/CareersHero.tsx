import { ArrowDownIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";

export function CareersHero() {
  return (
    <section className="bg-soft-background contour-bg-light border-b border-outline-variant py-20 lg:py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <Reveal variant="fade-right" duration={750} className="lg:col-span-6">
          <div className="flex flex-col gap-6 items-start text-left">
            <span className="font-label text-label-md text-primary uppercase tracking-wider">
              Careers at HEMS Nepal
            </span>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-navy text-balance">
              Engineer Water &amp; Hydropower Systems Across Nepal
            </h1>
            <p className="font-body text-body-lg text-body-text max-w-xl text-pretty">
              Work alongside civil, hydraulic, geotechnical, and SCADA
              specialists in our Mid-Baneshwor, Kathmandu office and across Himalayan river
              basins.
            </p>
            <div className="pt-2">
              <a
                href="#open-positions"
                className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-sm bg-accent text-on-accent font-label text-label-lg hover:brightness-95 transition-all duration-300 ease-out"
              >
                <span>View open positions</span>
                <ArrowDownIcon className="w-5 h-5 transition-transform duration-300 ease-out group-hover:translate-y-0.5" />
              </a>
            </div>
          </div>
        </Reveal>

        <Reveal variant="fade-left" delay={140} duration={800} className="lg:col-span-6">
          <div className="grid grid-cols-12 gap-4 items-stretch">
            <div className="col-span-7 overflow-hidden rounded-sm border border-outline-variant">
              <img
                src="/images/about_engineering_team.jpg"
                alt="HEMS engineering team reviewing structural drawings in the Kathmandu office"
                className="w-full h-96 object-cover transition-transform duration-700 ease-out hover:scale-105"
              />
            </div>
            <div className="col-span-5 grid grid-rows-2 gap-4">
              <div className="overflow-hidden rounded-sm border border-outline-variant">
                <img
                  src="/images/hero_hydro_dam.jpg"
                  alt="Hydropower dam headworks in a Himalayan river valley"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out hover:scale-105"
                />
              </div>
              <div className="overflow-hidden rounded-sm border border-outline-variant">
                <img
                  src="/images/project_spillway_weir.jpg"
                  alt="Concrete spillway weir during field hydraulic inspection"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out hover:scale-105"
                />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
