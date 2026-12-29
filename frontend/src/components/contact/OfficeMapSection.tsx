import { Reveal } from "@/components/Reveal";

export function OfficeMapSection() {
  return (
    <section
      className="bg-soft-background py-16 overflow-hidden"
      aria-label="Office location map"
    >
      <div className="max-w-7xl mx-auto px-6 flex flex-col gap-6">
        <Reveal variant="fade-up" duration={700}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-left">
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-headline-md text-navy">
                Office Location — Jwagal, Lalitpur
              </h2>
              <p className="font-body text-body-md text-body-text">
                10 minutes south of Thapathali Bridge, Kathmandu Valley.
              </p>
            </div>
            <span className="font-body text-body-sm text-muted-text tabular-nums">
              27.6845° N, 85.3188° E
            </span>
          </div>
        </Reveal>

        <Reveal variant="zoom-in" duration={800}>
          <div className="relative w-full h-80 lg:h-[400px] rounded-sm border border-outline-variant bg-background overflow-hidden">
            <svg
              viewBox="0 0 1200 400"
              className="w-full h-full"
              preserveAspectRatio="xMidYMid slice"
              role="img"
              aria-label="Map showing HEMS office at Jwagal, Lalitpur-10 near Bagmati River"
            >
              <rect width="1200" height="400" fill="#F3F6FB" />
              <g fill="#E6ECF7" stroke="#D8E2FD" strokeWidth="1">
                <rect x="60" y="135" width="160" height="80" rx="2" />
                <rect x="250" y="135" width="190" height="85" rx="2" />
                <rect x="470" y="140" width="180" height="75" rx="2" />
                <rect x="680" y="130" width="170" height="90" rx="2" />
                <rect x="880" y="140" width="240" height="85" rx="2" />
                <rect x="80" y="245" width="180" height="110" rx="2" />
                <rect x="290" y="245" width="150" height="110" rx="2" />
                <rect x="470" y="240" width="180" height="115" rx="2" />
                <rect x="680" y="245" width="190" height="110" rx="2" />
                <rect x="900" y="250" width="220" height="105" rx="2" />
              </g>
              <path
                d="M-20 82 C 180 65, 360 112, 560 88 C 760 64, 960 105, 1220 78"
                fill="none"
                stroke="#BCC6E1"
                strokeWidth="26"
                strokeLinecap="round"
              />
              <path
                d="M-20 82 C 180 65, 360 112, 560 88 C 760 64, 960 105, 1220 78"
                fill="none"
                stroke="#3857A7"
                strokeOpacity="0.22"
                strokeWidth="14"
                strokeLinecap="round"
              />
              <g stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round">
                <line x1="235" y1="0" x2="235" y2="400" />
                <line x1="455" y1="0" x2="455" y2="400" />
                <line x1="665" y1="0" x2="665" y2="400" />
                <line x1="870" y1="0" x2="870" y2="400" />
                <line x1="0" y1="230" x2="1200" y2="230" />
                <line x1="0" y1="365" x2="1200" y2="365" />
              </g>
              <g stroke="#D8E2FD" strokeWidth="1.5">
                <line x1="235" y1="0" x2="235" y2="400" />
                <line x1="455" y1="0" x2="455" y2="400" />
                <line x1="665" y1="0" x2="665" y2="400" />
                <line x1="0" y1="230" x2="1200" y2="230" />
              </g>
              <text x="120" y="72" fill="#3857A7" fontSize="13" fontWeight="600">
                Bagmati River
              </text>
              <text x="260" y="224" fill="#5B657C" fontSize="12" fontWeight="600">
                Kupondole
              </text>
              <text x="515" y="224" fill="#5B657C" fontSize="12" fontWeight="600">
                Jwagal Road
              </text>
              <text x="735" y="305" fill="#5B657C" fontSize="12" fontWeight="600">
                Patan Dhoka
              </text>
              <text x="955" y="185" fill="#5B657C" fontSize="12" fontWeight="600">
                UN Park Corridor
              </text>
              <circle cx="560" cy="200" r="28" fill="#3857A7" fillOpacity="0.14" />
              <circle cx="560" cy="200" r="11" fill="#14254A" stroke="#FFFFFF" strokeWidth="3" />
              <circle cx="560" cy="200" r="4" fill="#F2A81D" />
            </svg>

            <div className="absolute bottom-5 left-5 bg-background border border-outline-variant border-l-4 border-l-navy rounded-sm p-4 max-w-xs text-left shadow-sm">
              <span className="font-label text-label-sm text-primary uppercase tracking-wide">
                HEMS Office
              </span>
              <p className="font-title text-title-md text-navy mt-0.5">
                Jwagal, Lalitpur-10
              </p>
              <p className="font-body text-body-sm text-muted-text">
                Kathmandu Valley, Nepal
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
