import type { ContactBandContent, VacancyItem } from "@/types/content";

export const VACANCY_DEPARTMENTS = [
  "Hydropower & Dams",
  "Hydrology & Flood",
  "Water Supply",
  "SCADA & Telemetry",
];

export const VACANCY_JOB_TYPES = [
  "Full-Time",
  "Contract",
  "Field Assignment",
];

/** Default vacancies — swap with Django API (/api/vacancies/) once endpoints are wired. */
export const DEFAULT_VACANCIES: VacancyItem[] = [
  {
    slug: "senior-hydraulic-engineer",
    title: "Senior Hydraulic Engineer",
    department: "Hydropower & Dams",
    location: "Mid-Baneshwor, Kathmandu + Site Visits",
    jobType: "Full-Time",
    openings: 2,
    deadline: "05 Jan 2027",
    closingSoon: true,
  },
  {
    slug: "watershed-hydrologist",
    title: "Watershed Hydrologist",
    department: "Hydrology & Flood",
    location: "Mid-Baneshwor, Kathmandu",
    jobType: "Full-Time",
    openings: 1,
    deadline: "24 Jan 2027",
  },
  {
    slug: "resident-civil-engineer-headworks",
    title: "Resident Civil Engineer — Headworks",
    department: "Hydropower & Dams",
    location: "Lamjung District (Site)",
    jobType: "Field Assignment",
    openings: 2,
    deadline: "08 Jan 2027",
    closingSoon: true,
  },
  {
    slug: "scada-telemetry-engineer",
    title: "SCADA & Telemetry Engineer",
    department: "SCADA & Telemetry",
    location: "Mid-Baneshwor, Kathmandu + Field Commissioning",
    jobType: "Full-Time",
    openings: 1,
    deadline: "30 Jan 2027",
  },
  {
    slug: "water-supply-pipeline-specialist",
    title: "Water Supply & Pipeline Specialist",
    department: "Water Supply",
    location: "Mid-Baneshwor, Kathmandu",
    jobType: "Contract",
    openings: 1,
    deadline: "12 Feb 2027",
  },
];

export const CAREERS_CV_BAND_CONTENT: ContactBandContent = {
  headline: "Don’t See Your Discipline Listed?",
  description:
    "We welcome speculative CVs from geotechnical engineers, structural designers, and hydro-mechanical specialists year-round.",
  ctaLabel: "Submit General CV",
  ctaHref: "/contact",
};
