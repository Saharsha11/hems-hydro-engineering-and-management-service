import { Suspense } from "react";
import { VacancyEditorShell } from "@/components/vacancies/VacancyEditorShell";

async function VacancyEditorContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <VacancyEditorShell vacancyId={Number(id)} />;
}

export default function AdminEditVacancyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-soft-background flex items-center justify-center">
          <p className="font-body text-body-md text-muted-text">
            Loading vacancy...
          </p>
        </div>
      }
    >
      <VacancyEditorContent params={params} />
    </Suspense>
  );
}
