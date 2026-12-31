"use client";

import { AdminShell } from "@/components/layout/AdminShell";
import { VacancyEditor } from "@/components/vacancies/VacancyEditor";

export function VacancyEditorShell({ vacancyId }: { vacancyId: number | null }) {
  return <AdminShell>{() => <VacancyEditor vacancyId={vacancyId} />}</AdminShell>;
}
