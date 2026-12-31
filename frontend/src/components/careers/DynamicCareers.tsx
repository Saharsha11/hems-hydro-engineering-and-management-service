"use client";

import { useEffect, useMemo, useState } from "react";
import { ContactBand } from "@/components/ContactBand";
import { CareersHero } from "@/components/careers/CareersHero";
import { OpenPositionsSection } from "@/components/careers/OpenPositionsSection";
import {
  CAREERS_CV_BAND_CONTENT,
  DEFAULT_VACANCIES,
  VACANCY_DEPARTMENTS,
  VACANCY_JOB_TYPES,
} from "@/data/careers";
import { fetchPublicJson, type ApiVacancy } from "@/lib/api";
import type { VacancyItem } from "@/types/content";

function formatDeadline(dateStr: string | null): string {
  if (!dateStr) return "Open until filled";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function isClosingSoon(dateStr: string | null): boolean {
  if (!dateStr) return false;
  const parsed = new Date(`${dateStr}T23:59:59`);
  if (Number.isNaN(parsed.getTime())) return false;
  const diffDays = (parsed.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= 14;
}

export function DynamicCareers() {
  const [vacancies, setVacancies] = useState<VacancyItem[]>(DEFAULT_VACANCIES);

  useEffect(() => {
    let active = true;
    fetchPublicJson<ApiVacancy[]>("/api/public/vacancies/").then((list) => {
      if (!active || !list) return;
      setVacancies(
        list.map((v) => ({
          slug: v.slug,
          title: v.title,
          department: v.department || "Engineering",
          location: v.location || "Mid-Baneshwor, Kathmandu",
          jobType: (v.job_type || "Full-time") as VacancyItem["jobType"],
          openings: v.openings,
          deadline: formatDeadline(v.deadline),
          closingSoon: isClosingSoon(v.deadline),
          summary: v.overview || v.responsibilities,
        }))
      );
    });
    return () => {
      active = false;
    };
  }, []);

  const departments = useMemo(() => {
    const set = new Set<string>(vacancies.map((v) => v.department));
    return set.size > 0 ? Array.from(set).sort() : VACANCY_DEPARTMENTS;
  }, [vacancies]);

  const jobTypes = useMemo(() => {
    const set = new Set<string>(vacancies.map((v) => v.jobType));
    return set.size > 0 ? Array.from(set).sort() : VACANCY_JOB_TYPES;
  }, [vacancies]);

  return (
    <>
      <CareersHero />
      <OpenPositionsSection
        vacancies={vacancies}
        departments={departments}
        jobTypes={jobTypes}
      />
      <ContactBand content={CAREERS_CV_BAND_CONTENT} />
    </>
  );
}
