"use client";

import { AdminShell } from "@/components/layout/AdminShell";
import { VacanciesManager } from "@/components/vacancies/VacanciesManager";

export default function AdminVacanciesPage() {
  return <AdminShell>{() => <VacanciesManager />}</AdminShell>;
}
