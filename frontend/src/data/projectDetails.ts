import { DEFAULT_PORTFOLIO_PROJECTS } from "@/data/projects";
import type { ProjectFullDetail, ProjectGalleryItem } from "@/types/content";

const DEFAULT_GALLERY: ProjectGalleryItem[] = [
  {
    image: "/images/project_spillway_weir.avif",
    alt: "Radial spillway gates and stilling basin apron during flow testing",
    caption:
      "Radial spillway gates and stilling basin apron during dry-season hydraulic testing.",
    colSpan: "md:col-span-7",
  },
  {
    image: "/images/project_pumped_storage.avif",
    alt: "Powerhouse switchyard and steep valley alignment",
    caption:
      "Powerhouse switchyard and penstock alignment downstream of the headworks.",
    colSpan: "md:col-span-5",
  },
  {
    image: "/images/about_engineering_team.avif",
    alt: "HEMS engineers reviewing structural drawings at site",
    caption:
      "Principal engineers reviewing as-built structural reinforcement drawings.",
    colSpan: "md:col-span-5",
  },
  {
    image: "/images/project_scada_control.avif",
    alt: "Automated headworks gate telemetry and SCADA control desk",
    caption:
      "Automated headworks gate telemetry and real-time discharge monitoring desk.",
    colSpan: "md:col-span-7",
  },
];

const UPPER_MARSHYANGDI_DETAIL: ProjectFullDetail = {
  slug: "upper-marshyangdi-headworks",
  title: "Upper Marshyangdi Concrete Headworks & Desander",
  categoryLabel: "Hydropower · 42 MW Run-of-River",
  heroImage: "/images/hero_hydro_dam.avif",
  heroImageAlt:
    "Upper Marshyangdi Concrete Headworks and reservoir in Lamjung District",
  overviewParagraphs: [
    "Located on a steep, sediment-rich reach of the Marshyangdi River in Lamjung District, the 42 MW Upper Marshyangdi scheme required a compact concrete diversion weir and dual-chamber underground desander capable of handling intense monsoon bedload without interrupting dry-season peaking generation.",
    "HEMS served as lead civil and hydraulic consultant from detailed engineering design through construction supervision. Our team calibrated physical and 3D numerical models for the radial spillway gates, optimized flushing galleries to limit turbine runner abrasion, and oversaw concrete placement and hydro-mechanical commissioning ahead of commercial operation in 2025.",
  ],
  location: "Marshyangdi Basin, Lamjung",
  client: "Marshyangdi Hydro Power Co.",
  capacity: "42 MW (Run-of-River)",
  year: "2025",
  statusLabel: "Commissioned",
  statusTone: "success",
  scopeGroups: [
    {
      eyebrow: "Hydrology & Sediment",
      title: "Flood Routing & Desanding",
      items: [
        "10,000-year PMF spillway routing and stilling basin energy dissipation",
        "3D CFD sediment settling verification for particles above 0.20 mm",
      ],
    },
    {
      eyebrow: "Civil & Structural",
      title: "Headworks & Waterways",
      items: [
        "Concrete ogee weir, radial gate piers, and seismic stability analysis",
        "Dual-chamber underground desander caverns and 3.4 km headrace tunnel",
      ],
    },
    {
      eyebrow: "Supervision & QA/QC",
      title: "Construction & Commissioning",
      items: [
        "Resident site engineering, rock support mapping, and concrete QA/QC",
        "Hydro-mechanical gate wet testing and SCADA telemetry sign-off",
      ],
    },
  ],
  gallery: DEFAULT_GALLERY,
};

/** Full detail records for every project card in /projects. */
export const PROJECT_FULL_DETAILS: ProjectFullDetail[] =
  DEFAULT_PORTFOLIO_PROJECTS.map((project) => {
    if (project.slug === "upper-marshyangdi-headworks") {
      return UPPER_MARSHYANGDI_DETAIL;
    }

    return {
      slug: project.slug,
      title: project.title,
      categoryLabel: project.categoryLabel,
      heroImage: project.image,
      heroImageAlt: project.imageAlt,
      overviewParagraphs: [
        `${project.title} in ${project.location} addresses critical hydraulic, structural, and operational demands across Nepal’s river basins. HEMS supported the mandate with field-verified hydrological analysis, resilient structural engineering, and practical construction detailing.`,
        "Working alongside project developers, utility engineers, and site contractors, our multidisciplinary team delivered peer-reviewed technical calculations, tender documentation, and QA/QC supervision to safeguard long-term infrastructure performance.",
      ],
      location: project.location,
      client: "Nepal Water & Energy Partner",
      capacity: project.categoryLabel.split("·")[1]?.trim() ?? "N/A",
      year: "2025",
      statusLabel: project.statusLabel,
      statusTone: project.statusTone,
      scopeGroups: UPPER_MARSHYANGDI_DETAIL.scopeGroups,
      gallery: DEFAULT_GALLERY,
    };
  });

export function getProjectDetailBySlug(slug: string) {
  const index = PROJECT_FULL_DETAILS.findIndex((item) => item.slug === slug);
  if (index === -1) return null;

  const current = PROJECT_FULL_DETAILS[index];
  const prev =
    PROJECT_FULL_DETAILS[
      (index - 1 + PROJECT_FULL_DETAILS.length) % PROJECT_FULL_DETAILS.length
    ];
  const next = PROJECT_FULL_DETAILS[(index + 1) % PROJECT_FULL_DETAILS.length];

  return { current, prev, next };
}
