import type {
  CompanyStoryContent,
  ContactBandContent,
  CoreValueItem,
  MissionVisionContent,
  PageHeroContent,
  TeamMemberItem,
} from "@/types/content";

export const ABOUT_HERO_CONTENT: PageHeroContent = {
  headline: "About Hydro Engineering & Management Service",
  description:
    "An independent civil, hydraulic, and water infrastructure consultancy established in 2017 in Kathmandu Valley, Nepal.",
  image: "/images/about_engineering_team.avif",
  imageAlt: "HEMS engineering team reviewing hydro project plans at site",
};

export const COMPANY_STORY_CONTENT: CompanyStoryContent = {
  headline: "Grounded in Himalayan Hydrology Since 2017",
  paragraphs: [
    "Hydro Engineering and Management Service Pvt. Ltd. (HEMS) was founded in 2017 by practicing hydraulic and structural engineers to address the technical realities of Nepal’s steep river basins, monsoon sediment loads, and seismic terrain.",
    "Operating from Mid-Baneshwor, Kathmandu, our multidisciplinary team partners with public utilities, provincial water boards, and independent power producers across feasibility studies, detailed engineering design, and construction supervision.",
  ],
  image: "/images/project_pumped_storage.avif",
  imageAlt: "Hydropower headworks and steep mountain valley in Nepal",
};

export const MISSION_VISION_CONTENT: MissionVisionContent = {
  mission: {
    eyebrow: "Our Mission",
    statement:
      "To deliver technically rigorous, site-specific hydro engineering and water management solutions that safeguard communities and endure extreme Himalayan hydrology.",
    footnote:
      "Every feasibility study, spillway design, and watershed plan is anchored in field-verified geotechnical and hydrological data.",
  },
  vision: {
    eyebrow: "Our Vision",
    statement:
      "To set the standard for independent hydropower, dam safety, and watershed engineering consultancy across Nepal and South Asia’s river basins.",
    footnote:
      "Partnering with public utilities and clean-energy developers to build climate-resilient water infrastructure for future generations.",
  },
};

export const CORE_VALUES: CoreValueItem[] = [
  {
    number: "01",
    label: "Precision",
    icon: "precision",
    title: "Engineering Precision",
    description:
      "Every hydraulic structure is verified against site hydrology, geotechnical reality, and conservative safety factors.",
    footnote: "Site-Verified Calculations",
  },
  {
    number: "02",
    label: "Integrity",
    icon: "integrity",
    title: "Independent Accountability",
    description:
      "Objective technical advice free from equipment vendor bias, prioritizing lifecycle asset reliability.",
    footnote: "Vendor-Neutral Advisory",
  },
  {
    number: "03",
    label: "Stewardship",
    icon: "stewardship",
    title: "Basin Stewardship",
    description:
      "Respecting downstream ecosystems, sediment balance, and local water rights in every watershed intervention.",
    footnote: "Watershed Balance",
  },
  {
    number: "04",
    label: "Craft",
    icon: "craft",
    title: "Field-Tested Craft",
    description:
      "Senior engineers remain directly involved from initial river reconnaissance through commissioning.",
    footnote: "Principal-Led Execution",
  },
];

/** Default team members — swap with Django API (/api/team/) once endpoints are wired. */
export const DEFAULT_TEAM_MEMBERS: TeamMemberItem[] = [
  {
    name: "Swayambhu Shakya",
    position: "Managing Director / Sr. Hydropower Engineer",
    photo: "/images/team_rajesh_shrestha.avif",
    photoAlt: "Swayambhu Shakya, Managing Director / Sr. Hydropower Engineer",
  },
  {
    name: "Er. Anita Gurung",
    position: "Head of Hydrology & Water Resources",
    photo: "/images/team_anita_gurung.avif",
    photoAlt: "Er. Anita Gurung, Head of Hydrology & Water Resources",
  },
  {
    name: "Er. Bikram Adhikari",
    position: "Principal Geotechnical & Dam Safety Engineer",
    photo: "/images/team_bikram_adhikari.avif",
    photoAlt: "Er. Bikram Adhikari, Principal Geotechnical & Dam Safety Engineer",
  },
];

export const ABOUT_CONTACT_BAND_CONTENT: ContactBandContent = {
  headline: "Discuss Your Upcoming Hydro or Water Project",
  description:
    "Speak with our Kathmandu engineering team regarding feasibility studies, dam safety reviews, or watershed infrastructure.",
  ctaLabel: "Contact Engineering Team",
  ctaHref: "/contact",
};
