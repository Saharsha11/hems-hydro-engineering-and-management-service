import type {
  AboutContent,
  ContactBandContent,
  HeroContent,
  NavLink,
  ProjectItem,
  ServiceItem,
  SiteInfo,
} from "@/types/content";

export const SITE_INFO: SiteInfo = {
  shortName: "HEMS",
  tagline: "Hydro Engineering & Management Service",
  fullName: "Hydro Engineering & Management Service Pvt. Ltd.",
  footerSummary:
    "Independent hydro engineering and water infrastructure consultancy established in 2017 in Nepal.",
  addressLines: ["Mid-Baneshwor, Kathmandu", "Nepal"],
  email: "info@hems-nepal.com",
  phone: "+977-1-5550142",
  officeHours: "Sun–Fri, 09:30–17:30 NPT",
  copyright:
    "© 2026 Hydro Engineering and Management Service Pvt. Ltd. (HEMS). Established 2017.",
  adminPortalUrl:
    process.env.NEXT_PUBLIC_ADMIN_URL || "http://admin.localhost:3001",
};

export const NAV_LINKS: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Projects", href: "/projects" },
  { label: "Gallery", href: "/gallery" },
  { label: "Careers", href: "/careers" },
];

export const FOOTER_LINKS: NavLink[] = [
  ...NAV_LINKS,
  { label: "Contact us", href: "/contact" },
];

export const HERO_CONTENT: HeroContent = {
  headline: "Hydro Engineering & Water Infrastructure for Nepal’s River Basins",
  description:
    "Established in 2017, Hydro Engineering and Management Service Pvt. Ltd. delivers civil, hydraulic, and watershed engineering across Nepal.",
  image: "/images/hero_hydro_dam.avif",
  imageAlt: "Concrete hydroelectric dam and Himalayan river valley in Nepal",
  ctaLabel: "Discuss a Project",
  ctaHref: "/contact",
};

export const ABOUT_CONTENT: AboutContent = {
  headline:
    "Established in 2017 to engineer resilient hydropower, dam safety, and water management systems across Nepal.",
  description:
    "From high-gradient Himalayan river valleys to municipal water networks, our multidisciplinary engineers support public authorities and private developers from feasibility and hydrological modeling through detailed design and construction supervision.",
  image: "/images/about_engineering_team.avif",
  imageAlt: "HEMS engineers reviewing hydropower site plans and structural drawings",
  ctaLabel: "About HEMS Pvt. Ltd.",
  ctaHref: "/about",
};

/** Default services — swap with Django API (/api/services/) once endpoints are wired. */
export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    slug: "hydropower",
    title: "Hydropower Engineering",
    description:
      "Feasibility studies, headworks and intake layout, penstock alignment, powerhouse civil design, and electro-mechanical coordination for run-of-river and storage schemes.",
    image: "/images/project_pumped_storage.avif",
    imageAlt: "Hydropower Engineering",
  },
  {
    slug: "damsafety",
    title: "Dam Safety & Spillway Design",
    description:
      "Structural stability assessments, spillway gate rehabilitation, stilling basin energy dissipation, and seepage instrumentation for concrete and embankment dams.",
    image: "/images/project_spillway_weir.avif",
    imageAlt: "Dam Safety & Spillway Design",
  },
  {
    slug: "hydrology",
    title: "Hydrology & Flood Modeling",
    description:
      "Catchment rainfall-runoff analysis, glacial lake outburst flood (GLOF) risk evaluation, sediment transport modeling, and probable maximum flood routing.",
    image: "/images/hero_hydro_dam.avif",
    imageAlt: "Hydrology & Flood Modeling",
  },
  {
    slug: "watersupply",
    title: "Water Supply & Irrigation",
    description:
      "Raw-water intake structures, gravity transmission mains, municipal treatment plant hydraulics, and command-area irrigation canal rehabilitation.",
    image: "/images/project_water_treatment.avif",
    imageAlt: "Water Supply & Irrigation",
  },
  {
    slug: "scada",
    title: "SCADA & Watershed Telemetry",
    description:
      "Automated river-stage gauging, spillway gate telemetry, powerhouse control systems, and real-time basin monitoring dashboards.",
    image: "/images/project_scada_control.avif",
    imageAlt: "SCADA & Watershed Telemetry",
  },
];

/** Default selected projects — swap with Django API (/api/projects/) once endpoints are wired. */
export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    slug: "upper-trishuli-hydropower-project",
    title: "Upper Trishuli Hydropower Project",
    location: "Rasuwa District, Bagmati Province",
    image: "/images/project_pumped_storage.avif",
    imageAlt: "Upper Trishuli Hydropower Project",
    isFeatured: true,
  },
  {
    slug: "kaligandaki-spillway-rehabilitation",
    title: "Kaligandaki Spillway Rehabilitation",
    location: "Syangja District, Gandaki Province",
    image: "/images/project_spillway_weir.avif",
    imageAlt: "Kaligandaki Spillway Rehabilitation",
  },
  {
    slug: "melamchi-basin-water-intake-treatment",
    title: "Melamchi Basin Water Intake & Treatment",
    location: "Sindhupalchok, Bagmati Province",
    image: "/images/project_water_treatment.avif",
    imageAlt: "Melamchi Basin Water Intake & Treatment",
  },
];

export const CONTACT_BAND_CONTENT: ContactBandContent = {
  headline: "Planning a Hydropower or Water Infrastructure Project?",
  description:
    "Connect with our Kathmandu engineering team to discuss feasibility studies, hydraulic modeling, or construction supervision.",
  ctaLabel: "Contact Engineering Team",
  ctaHref: "/contact",
};
