import type {
  ContactBandContent,
  ServiceDetailItem,
  ServicesIntroContent,
} from "@/types/content";

export const SERVICES_INTRO_CONTENT: ServicesIntroContent = {
  eyebrow: "Engineering Services",
  headline: "Hydro & Water Infrastructure Engineering",
  description:
    "Six specialized engineering disciplines supporting hydropower developers, public water utilities, and watershed authorities across Nepal from feasibility through commissioning.",
  ctaLabel: "Discuss a project scope",
  ctaHref: "/contact",
};

/** Default services — swap with Django API (/api/services/) once endpoints are wired. */
export const DEFAULT_SERVICE_DETAILS: ServiceDetailItem[] = [
  {
    slug: "hydropower",
    category: "Hydropower Engineering",
    navLabel: "Hydropower & Pumped Storage",
    title: "Hydropower & Pumped Storage",
    description:
      "End-to-end civil and hydraulic engineering for run-of-river, peaking, and pumped storage schemes tailored to steep Himalayan gradients and high monsoon sediment loads.",
    image: "/images/project_pumped_storage.avif",
    imageAlt:
      "Run-of-river and pumped storage hydropower plant in a steep Himalayan valley",
    keyTasks: [
      "Reconnaissance, feasibility studies, and energy yield optimization",
      "Headworks, desander basins, headrace tunnels, and surge shafts",
      "Penstock alignment, powerhouse structural design, and tender documents",
    ],
  },
  {
    slug: "dam-safety",
    category: "Structural & Geotechnical",
    navLabel: "Dam Safety & Rehabilitation",
    title: "Dam Safety & Rehabilitation",
    description:
      "Independent safety audits, seismic stability evaluations, and structural rehabilitation for concrete gravity dams, barrages, and embankment structures.",
    image: "/images/project_spillway_weir.avif",
    imageAlt: "Concrete diversion weir and radial spillway gates during inspection",
    keyTasks: [
      "Comprehensive dam safety inspections and Emergency Action Plans (EAP)",
      "Seepage instrumentation, piezometer networks, and foundation grouting",
      "Spillway capacity upgrades and stilling basin scour remediation",
    ],
  },
  {
    slug: "hydrology",
    category: "River Basin Analysis",
    navLabel: "Hydrology & Flood Modeling",
    title: "Hydrology & Flood Modeling",
    description:
      "Catchment-scale hydrological modeling, glacial lake outburst flood (GLOF) risk assessments, and 2D/3D hydraulic simulations for resilient river structures.",
    image: "/images/hero_hydro_dam.avif",
    imageAlt: "Concrete hydroelectric dam and river basin spillway in Nepal",
    keyTasks: [
      "Probable Maximum Flood (PMF) routing and flood frequency analysis",
      "2D/3D CFD spillway modeling and sediment transport studies",
      "Riverbank protection, flood inundation mapping, and climate resilience",
    ],
  },
  {
    slug: "water-supply",
    category: "Water Infrastructure",
    navLabel: "Municipal Water & Irrigation",
    title: "Municipal Water & Irrigation",
    description:
      "Hydraulic network design, bulk water intake works, treatment plant engineering, and command-area irrigation modernization for municipalities and provinces.",
    image: "/images/project_water_treatment.avif",
    imageAlt: "Municipal water treatment plant and sedimentation basins",
    keyTasks: [
      "Raw-water intake structures and gravity-fed transmission mains",
      "Water treatment plant hydraulics and non-revenue water (NRW) audits",
      "Canal lining, cross-drainage works, and lift irrigation schemes",
    ],
  },
  {
    slug: "scada",
    category: "Instrumentation & Control",
    navLabel: "SCADA & Telemetry Systems",
    title: "SCADA & Telemetry Systems",
    description:
      "Real-time hydrological telemetry, automated spillway gate control, and powerhouse SCADA architecture built for remote mountain sites.",
    image: "/images/project_scada_control.avif",
    imageAlt: "Hydropower SCADA control room and telemetry monitoring screens",
    keyTasks: [
      "PLC control architecture and remote spillway gate automation",
      "Automated river gauging, rainfall, and piezometer telemetry",
      "Early warning flood alerting and operator commissioning support",
    ],
  },
  {
    slug: "esia-licensing",
    category: "Compliance & Advisory",
    navLabel: "ESIA & Regulatory Licensing",
    title: "ESIA & Regulatory Licensing",
    description:
      "Environmental and Social Impact Assessments, environmental flow compliance, and Owner’s Engineer supervision for generation and water-use approvals.",
    image: "/images/about_engineering_team.avif",
    imageAlt:
      "HEMS engineers reviewing regulatory drawings and site environmental plans",
    keyTasks: [
      "IEE and EIA/ESIA baseline surveys, public hearings, and mitigation plans",
      "Department of Electricity Development (DoED) survey & generation filings",
      "Owner’s Engineer QA/QC, contractor bid evaluation, and site supervision",
    ],
  },
];

export const SERVICES_CONTACT_BAND_CONTENT: ContactBandContent = {
  headline: "Preparing an RFP or Feasibility Study?",
  description:
    "Speak directly with our Kathmandu engineering team to scope hydraulic modeling, dam safety audits, or watershed infrastructure.",
  ctaLabel: "Contact Engineering Team",
  ctaHref: "/contact",
};
