import type { Metadata } from "next";
import { ContactBand } from "@/components/ContactBand";
import { CareersHero } from "@/components/careers/CareersHero";
import { OpenPositionsSection } from "@/components/careers/OpenPositionsSection";
import {
  CAREERS_CV_BAND_CONTENT,
  DEFAULT_VACANCIES,
  VACANCY_DEPARTMENTS,
  VACANCY_JOB_TYPES,
} from "@/data/careers";

export const metadata: Metadata = {
  title: "HEMS — Careers",
  description:
    "Work alongside civil, hydraulic, geotechnical, and SCADA specialists in our Mid-Baneshwor, Kathmandu office and across Himalayan river basins.",
};

export default function CareersPage() {
  return (
    <>
      <CareersHero />
      <OpenPositionsSection
        vacancies={DEFAULT_VACANCIES}
        departments={VACANCY_DEPARTMENTS}
        jobTypes={VACANCY_JOB_TYPES}
      />
      <ContactBand content={CAREERS_CV_BAND_CONTENT} />
    </>
  );
}
