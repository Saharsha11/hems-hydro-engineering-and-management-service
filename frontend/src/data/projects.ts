import type {
  ContactBandContent,
  PortfolioProject,
  ProjectCategory,
} from "@/types/content";

export const PROJECT_FILTERS: { id: "all" | ProjectCategory; label: string }[] =
  [
    { id: "all", label: "All Projects" },
    { id: "hydropower", label: "Hydropower" },
    { id: "dam-safety", label: "Dam Safety" },
    { id: "water-supply", label: "Water Supply" },
    { id: "scada", label: "SCADA & Telemetry" },
  ];

/** Default portfolio projects — swap with Django API (/api/projects/) once endpoints are wired. */
export const DEFAULT_PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    slug: "upper-marshyangdi-headworks",
    title: "Upper Marshyangdi Concrete Headworks & Desander",
    category: "hydropower",
    categoryLabel: "Hydropower · 42 MW Run-of-River",
    statusLabel: "Commissioned",
    statusTone: "success",
    location: "Marshyangdi Basin, Lamjung District",
    scope: "Detailed Design & Construction Supervision",
    image: "/images/hero_hydro_dam.avif",
    imageAlt: "Upper Marshyangdi Concrete Headworks",
    isFeatured: true,
    colSpan: "md:col-span-12 lg:col-span-8",
  },
  {
    slug: "mid-kaligandaki-peaking",
    title: "Mid-Kaligandaki Peaking Hydro Station",
    category: "hydropower",
    categoryLabel: "Hydropower · 65 MW",
    statusLabel: "Under Construction",
    statusTone: "primary",
    location: "Myagdi & Parbat Districts",
    image: "/images/project_pumped_storage.avif",
    imageAlt: "Mid-Kaligandaki Peaking Hydro Station",
    colSpan: "md:col-span-6 lg:col-span-4",
  },
  {
    slug: "kulekhani-spillway-audit",
    title: "Kulekhani Spillway & Radial Gate Audit",
    category: "dam-safety",
    categoryLabel: "Dam Safety · Spillway",
    statusLabel: "Completed",
    statusTone: "success",
    location: "Makwanpur District, Bagmati Province",
    image: "/images/project_spillway_weir.avif",
    imageAlt: "Kulekhani Spillway & Radial Gate Rehabilitation",
    colSpan: "md:col-span-6 lg:col-span-5",
  },
  {
    slug: "lalitpur-bulk-water-treatment",
    title: "Lalitpur Bulk Water Treatment & Transmission Network",
    category: "water-supply",
    categoryLabel: "Water Supply · 140 MLD",
    statusLabel: "Commissioned",
    statusTone: "success",
    location: "Kathmandu Valley, Lalitpur",
    image: "/images/project_water_treatment.avif",
    imageAlt: "Lalitpur Bulk Water Treatment Facility",
    colSpan: "md:col-span-6 lg:col-span-7",
  },
  {
    slug: "sunkoshi-basin-scada",
    title: "Sunkoshi Basin SCADA & Flood Early Warning Network",
    category: "scada",
    categoryLabel: "SCADA & Telemetry · 14 Gauging Stations",
    statusLabel: "Active Rollout",
    statusTone: "primary",
    location: "Sindhupalchok & Dolakha Districts",
    image: "/images/project_scada_control.avif",
    imageAlt: "Sunkoshi Basin SCADA & Flood Telemetry Center",
    colSpan: "md:col-span-6 lg:col-span-7",
  },
  {
    slug: "bheri-babai-diversion-review",
    title: "Bheri-Babai Diversion Weir & Seepage Review",
    category: "dam-safety",
    categoryLabel: "Dam Safety · Geotechnical",
    statusLabel: "Detailed Design",
    statusTone: "warning",
    location: "Surkhet District, Karnali Province",
    image: "/images/about_engineering_team.avif",
    imageAlt: "Bheri-Babai Diversion Weir Safety Review",
    colSpan: "md:col-span-6 lg:col-span-5",
  },
];

export const PROJECTS_CONTACT_BAND_CONTENT: ContactBandContent = {
  headline: "Discuss Your Upcoming Hydro or Water Project",
  description:
    "Speak with our Kathmandu engineering team regarding feasibility studies, dam safety reviews, or watershed infrastructure.",
  ctaLabel: "Contact Engineering Team",
  ctaHref: "/contact",
};
