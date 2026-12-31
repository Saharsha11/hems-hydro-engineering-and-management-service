import { DEFAULT_SERVICE_DETAILS } from "@/data/services";
import type {
  ServiceApproachStep,
  ServiceFaqItem,
  ServiceFullDetail,
  ServiceRelatedProject,
} from "@/types/content";

const DEFAULT_APPROACH_STEPS: ServiceApproachStep[] = [
  {
    number: "01",
    title: "Site Appraisal",
    description:
      "Field walkovers, geological mapping, and hydrological gauging review to validate scheme layout.",
  },
  {
    number: "02",
    title: "Hydraulic Modeling",
    description:
      "1D/2D flood routing, sediment settling simulations, and energy generation optimization.",
  },
  {
    number: "03",
    title: "Detailed Design",
    description:
      "Structural calculations, reinforcement drawings, and tunnel support schedules ready for construction.",
  },
  {
    number: "04",
    title: "Tender & Licensing",
    description:
      "DoED technical compliance filings, EPC/civil bid packages, and contractor evaluation.",
  },
  {
    number: "05",
    title: "Site QA/QC",
    description:
      "Resident engineering supervision, concrete and rock-anchor testing, and wet-commissioning sign-off.",
  },
];

const DEFAULT_RELATED_PROJECTS: ServiceRelatedProject[] = [
  {
    slug: "upper-trishuli-3b",
    region: "Rasuwa & Nuwakot, Bagmati Province",
    title: "Upper Trishuli-3B Peaking Run-of-River",
    summary:
      "Detailed engineering design of headworks, 3.8 km headrace tunnel, and surface powerhouse structures.",
    image: "/images/project_pumped_storage.avif",
    imageAlt: "Upper Trishuli-3B Peaking Run-of-River hydropower site",
  },
  {
    slug: "kulekhani-spillway",
    region: "Makwanpur, Bagmati Province",
    title: "Kulekhani Spillway & Intake Rehabilitation",
    image: "/images/project_spillway_weir.avif",
    imageAlt: "Kulekhani Spillway and Intake Rehabilitation",
  },
  {
    slug: "marshyangdi-cascade",
    region: "Lamjung, Gandaki Province",
    title: "Marshyangdi Cascade Headworks & Telemetry",
    image: "/images/project_scada_control.avif",
    imageAlt: "Marshyangdi Basin Telemetry and Headworks Study",
  },
];

const DEFAULT_FAQS: ServiceFaqItem[] = [
  {
    question:
      "How does HEMS address high monsoon sediment loads in Himalayan run-of-river intakes?",
    answer:
      "We combine river-bend intake siting, gravel traps, and multi-chamber Dufour-type or intermittent-flushing desanding basins calibrated to local quartz content and particle-size distributions, protecting turbine runners from abrasive wear.",
  },
  {
    question:
      "Does HEMS handle Department of Electricity Development (DoED) technical filings?",
    answer:
      "Yes. Our team prepares feasibility reports, generation license technical annexes, and Nepal Electricity Authority (NEA) grid-connection documentation in full compliance with DoED guidelines.",
  },
  {
    question:
      "Can HEMS act as Owner’s Engineer during construction after completing the design?",
    answer:
      "Yes. Retaining the design team for construction supervision ensures continuity during underground excavation, rock-support adjustments, and hydro-mechanical installation QA/QC.",
  },
  {
    question:
      "What modeling tools do you use for hydraulic and structural verification?",
    answer:
      "We use HEC-RAS, HEC-HMS, and FLOW-3D for hydraulic and flood routing, alongside PLAXIS and SAP2000/STAAD.Pro for geotechnical stability and structural seismic analysis.",
  },
];

const HYDROPOWER_DETAIL: ServiceFullDetail = {
  slug: "hydropower",
  title: "Hydropower & Pumped Storage",
  navLabel: "Hydropower & Pumped Storage",
  heroDescription:
    "End-to-end civil, hydraulic, and geotechnical engineering for run-of-river, peaking, and pumped storage schemes across Nepal’s river basins.",
  heroImage: "/images/project_pumped_storage.avif",
  heroImageAlt: "Hydropower headworks and steep Himalayan river valley in Nepal",
  overviewHeadline:
    "Engineered for steep Himalayan gradients, seasonal monsoon flows, and high sediment loads.",
  overviewParagraphs: [
    "Developing hydropower in Nepal requires balancing aggressive head-race geometry with resilient sediment exclusion and seismic safety. Since 2017, HEMS has supported independent power producers, joint ventures, and public utilities from early reconnaissance through detailed engineering design and commissioning.",
    "Our civil, hydraulic, and geotechnical teams work in close coordination to optimize intake arrangements, desander efficiency, tunnel support classes, penstock alignment, and powerhouse layouts—reducing construction risk and lifecycle maintenance costs across Koshi, Gandaki, and Karnali watersheds.",
  ],
  directDeskNote:
    "Speak with our hydropower lead in Mid-Baneshwor, Kathmandu for RFP scoping or technical due diligence.",
  deliverables: [
    {
      title: "Reconnaissance & Feasibility Studies",
      description:
        "Desk studies, topographic alignment, installed capacity optimization, and financial viability modeling.",
    },
    {
      title: "Hydrology & Sediment Analysis",
      description:
        "Flow duration curves, probable maximum flood routing, and monsoon suspended-sediment characterization.",
    },
    {
      title: "Headworks, Weir & Desander Design",
      description:
        "Diversion weirs, side and bottom intakes, flushing galleries, and multi-chamber settling basins.",
    },
    {
      title: "Headrace Tunnels & Surge Shafts",
      description:
        "Rock mass classification, NATM support systems, concrete lining design, and transient surge analysis.",
    },
    {
      title: "Penstock & Valve Chamber Hydraulics",
      description:
        "Steel-lined pressure shafts, bifurcations, anchor blocks, and water-hammer pressure control.",
    },
    {
      title: "Powerhouse & Tailrace Civil Design",
      description:
        "Surface and underground cavern layouts, machine foundations, crane beams, and tailrace discharge structures.",
    },
    {
      title: "Electro-Mechanical Coordination",
      description:
        "Turbine-generator interface sizing, switchyard civil works, and grid interconnection specifications.",
    },
    {
      title: "Tender Documents & Site Supervision",
      description:
        "FIDIC-aligned BoQs, technical specifications, bid evaluation, and Owner’s Engineer QA/QC oversight.",
    },
  ],
  approachSteps: DEFAULT_APPROACH_STEPS,
  gallery: [
    {
      image: "/images/hero_hydro_dam.avif",
      alt: "Concrete hydroelectric dam and spillway gates in a Himalayan river gorge",
      caption:
        "Concrete gravity diversion structure and gated spillway engineered for monsoon flood passage.",
    },
    {
      image: "/images/project_spillway_weir.avif",
      alt: "Spillway weir and stilling basin during hydraulic inspection",
      caption:
        "Stilling basin and radial gate inspection during pre-monsoon readiness checks.",
    },
    {
      image: "/images/about_engineering_team.avif",
      alt: "HEMS engineers reviewing hydropower design drawings",
      caption:
        "Lead civil and hydraulic engineers reviewing headworks reinforcement details in Kathmandu.",
    },
  ],
  relatedProjects: DEFAULT_RELATED_PROJECTS,
  faqs: DEFAULT_FAQS,
  enquiryHeadline: "Planning a Hydropower or Pumped Storage Project?",
  enquiryDescription:
    "Share your river basin, target capacity, or RFP timeline with our Kathmandu engineering desk.",
};

/** Build full detail records for all 6 disciplines so every /services/[slug] route works cleanly. */
export const SERVICE_FULL_DETAILS: ServiceFullDetail[] =
  DEFAULT_SERVICE_DETAILS.map((service) => {
    if (service.slug === "hydropower") {
      return HYDROPOWER_DETAIL;
    }

    return {
      slug: service.slug,
      title: service.title,
      navLabel: service.navLabel,
      heroDescription: service.description,
      heroImage: service.image,
      heroImageAlt: service.imageAlt,
      overviewHeadline: `${service.title} tailored for Nepal’s river basins and terrain.`,
      overviewParagraphs: [
        service.description,
        "Since 2017, HEMS has delivered independent, field-verified engineering advisory for public utilities, provincial water agencies, and private infrastructure developers across Nepal—balancing technical safety with lifecycle reliability.",
      ],
      directDeskNote: `Speak with our ${service.category.toLowerCase()} lead in Mid-Baneshwor, Kathmandu for RFP scoping or technical due diligence.`,
      deliverables: [
        ...service.keyTasks.map((task) => ({
          title: task,
          description:
            "Delivered in accordance with applicable Nepal standards, international best practices, and site-verified field data.",
        })),
        {
          title: "Technical Review & Reporting",
          description:
            "Independent peer review, calculation verification, and clear executive documentation for project stakeholders.",
        },
        {
          title: "Tender Support & Supervision",
          description:
            "Specification drafting, contractor bid evaluation, and Owner’s Engineer QA/QC oversight during execution.",
        },
        {
          title: "Regulatory & Compliance Annexes",
          description:
            "Prepared documentation ready for authority submission, environmental review, and lender due diligence.",
        },
      ],
      approachSteps: DEFAULT_APPROACH_STEPS,
      gallery: [
        {
          image: service.image,
          alt: service.imageAlt,
          caption: `${service.title} field scope and engineering infrastructure context.`,
        },
        {
          image: "/images/project_spillway_weir.avif",
          alt: "Spillway weir and stilling basin during hydraulic inspection",
          caption:
            "Field inspection and hydraulic verification supporting pre-monsoon readiness.",
        },
        {
          image: "/images/about_engineering_team.avif",
          alt: "HEMS engineers reviewing design drawings",
          caption:
            "Senior civil and hydraulic engineers reviewing technical drawings in Kathmandu.",
        },
      ],
      relatedProjects: DEFAULT_RELATED_PROJECTS,
      faqs: DEFAULT_FAQS,
      enquiryHeadline: `Planning a ${service.title} Mandate?`,
      enquiryDescription:
        "Share your project location, scope summary, or RFP timeline with our Kathmandu engineering desk.",
    };
  });

export function getServiceDetailBySlug(slug: string) {
  const index = SERVICE_FULL_DETAILS.findIndex((item) => item.slug === slug);
  if (index === -1) return null;

  const current = SERVICE_FULL_DETAILS[index];
  const prev =
    SERVICE_FULL_DETAILS[
      (index - 1 + SERVICE_FULL_DETAILS.length) % SERVICE_FULL_DETAILS.length
    ];
  const next = SERVICE_FULL_DETAILS[(index + 1) % SERVICE_FULL_DETAILS.length];

  return { current, prev, next };
}
