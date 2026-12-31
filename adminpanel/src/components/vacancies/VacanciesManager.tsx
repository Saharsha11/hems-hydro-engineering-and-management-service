"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircleIcon,
  PlusIcon,
  WarningIcon,
  WorkIcon,
} from "@/components/Icons";
import { useToast } from "@/components/ui/ToastProvider";
import {
  deleteVacancy,
  fetchVacancies,
  type AdminVacancy,
} from "@/lib/api";

type StatusTab = "all" | "open" | "closing" | "draft" | "closed";

function isClosingSoon(vacancy: AdminVacancy): boolean {
  if (vacancy.status !== "open" || !vacancy.deadline) return false;
  const deadlineDate = new Date(`${vacancy.deadline}T23:59:59`);
  if (Number.isNaN(deadlineDate.getTime())) return false;
  const now = new Date();
  const diffDays = (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= 14;
}

function formatDeadline(dateStr: string | null): string {
  if (!dateStr) return "—";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function VacanciesManager() {
  const { showToast } = useToast();
  const [vacancies, setVacancies] = useState<AdminVacancy[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<StatusTab>("all");

  const [pendingDelete, setPendingDelete] = useState<AdminVacancy | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchVacancies()
      .then((list) => {
        if (!active) return;
        setVacancies(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load vacancies.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const counts = useMemo(() => {
    let open = 0;
    let closing = 0;
    let draft = 0;
    let closed = 0;
    for (const v of vacancies) {
      if (v.status === "draft") draft += 1;
      else if (v.status === "closed") closed += 1;
      else if (isClosingSoon(v)) closing += 1;
      else open += 1;
    }
    return { all: vacancies.length, open, closing, draft, closed };
  }, [vacancies]);

  const filteredVacancies = useMemo(() => {
    if (activeTab === "all") return vacancies;
    return vacancies.filter((v) => {
      if (activeTab === "draft") return v.status === "draft";
      if (activeTab === "closed") return v.status === "closed";
      if (activeTab === "closing") return isClosingSoon(v);
      return v.status === "open" && !isClosingSoon(v);
    });
  }, [vacancies, activeTab]);

  async function handleConfirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteVacancy(pendingDelete.id);
      setVacancies((prev) => prev.filter((v) => v.id !== pendingDelete.id));
      showToast(`Deleted "${pendingDelete.title}".`, "success");
      setPendingDelete(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to delete vacancy.";
      setError(msg);
      showToast(msg, "error");
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  const tabs: { key: StatusTab; label: string }[] = [
    { key: "all", label: `All (${counts.all})` },
    { key: "open", label: `Open (${counts.open})` },
    { key: "closing", label: `Closing Soon (${counts.closing})` },
    { key: "draft", label: `Draft (${counts.draft})` },
    { key: "closed", label: `Closed (${counts.closed})` },
  ];

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-outline-variant">
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-primary uppercase tracking-wider">
            Vacancies
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
            Open Positions &amp; Listings
          </h1>
          <p className="font-body text-body-md text-muted-text">
            Publish job openings, monitor closing-soon deadlines, and manage
            listings on the Careers page.
          </p>
        </div>

        <Link
          href="/vacancies/new"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover transition-colors self-start lg:self-auto"
        >
          <PlusIcon className="w-[18px] h-[18px]" />
          <span>Post Vacancy</span>
        </Link>
      </section>

      {error && (
        <div
          role="alert"
          className="bg-error-container text-on-error-container rounded-sm px-4 py-3 flex items-center gap-2.5"
        >
          <AlertCircleIcon className="w-[18px] h-[18px] shrink-0" />
          <span className="font-body text-body-sm">{error}</span>
        </div>
      )}

      {/* Delete Confirmation Banner */}
      {pendingDelete && (
        <div
          role="alertdialog"
          aria-labelledby="delete-msg"
          className="border border-error bg-error-container text-on-error-container rounded-sm px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <WarningIcon className="w-5 h-5 shrink-0" />
            <span id="delete-msg" className="font-body text-body-md">
              Delete &ldquo;{pendingDelete.title}&rdquo;? This action will
              remove the listing from the public Careers page.
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setPendingDelete(null)}
              className="px-3.5 py-1.5 rounded-sm border border-outline bg-background text-navy font-label text-label-sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={deleting}
              className="px-3.5 py-1.5 rounded-sm bg-error text-on-primary font-label text-label-sm disabled:opacity-60 cursor-pointer"
            >
              {deleting ? "Deleting..." : "Confirm Delete"}
            </button>
          </div>
        </div>
      )}

      {/* Status Tabs */}
      <div
        className="border-b border-outline-variant flex flex-wrap items-center gap-6"
        role="tablist"
        aria-label="Vacancy status filter"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.key)}
              className={`pb-3 border-b-2 font-label text-label-md transition-colors cursor-pointer ${
                isActive
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-text hover:text-navy"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Vacancies Table / Empty State */}
      <section className="flex flex-col gap-4">
        {loading ? (
          <div className="border border-outline-variant rounded-sm px-4 py-8 text-center">
            <p className="font-body text-body-sm text-muted-text">
              Loading vacancies...
            </p>
          </div>
        ) : filteredVacancies.length === 0 ? (
          <div className="border border-outline-variant rounded-sm bg-soft-background p-10 text-center flex flex-col items-center gap-3">
            <WorkIcon className="w-7 h-7 text-muted-text" />
            <h2 className="font-title text-title-md text-navy">
              No vacancies in this status
            </h2>
            <p className="font-body text-body-sm text-muted-text max-w-md">
              There are currently no job listings matching this filter. Post a
              new vacancy or switch tabs to view other roles.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto border border-outline-variant rounded-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-soft-background border-b border-outline-variant">
                <tr>
                  <th className="py-3 px-4 font-label text-label-sm text-navy">
                    Position Title
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-navy">
                    Department
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-navy">
                    Location &amp; Type
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-navy">
                    Openings
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-navy">
                    Applicants
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-navy">
                    Deadline
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-navy">
                    Status
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-navy text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filteredVacancies.map((v) => {
                  const closing = isClosingSoon(v);
                  return (
                    <tr
                      key={v.id}
                      className="hover:bg-soft-background/60 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-label text-label-md text-navy">
                        {v.title}
                      </td>
                      <td className="py-3.5 px-4 font-body text-body-sm text-body-text">
                        {v.department || "—"}
                      </td>
                      <td className="py-3.5 px-4 font-body text-body-sm text-muted-text">
                        {[v.location, v.job_type].filter(Boolean).join(" · ") ||
                          "—"}
                      </td>
                      <td className="py-3.5 px-4 font-body text-body-sm text-body-text tabular-nums">
                        {v.openings}
                      </td>
                      <td className="py-3.5 px-4 font-body text-body-sm text-body-text tabular-nums">
                        {v.applicant_count}
                      </td>
                      <td className="py-3.5 px-4 font-body text-body-sm text-muted-text tabular-nums">
                        {formatDeadline(v.deadline)}
                      </td>
                      <td className="py-3.5 px-4">
                        {v.status === "draft" ? (
                          <span className="inline-flex px-2.5 py-0.5 rounded-sm bg-warning-container text-on-warning-container font-label text-label-sm">
                            Draft
                          </span>
                        ) : v.status === "closed" ? (
                          <span className="inline-flex px-2.5 py-0.5 rounded-sm bg-soft-background border border-outline-variant text-muted-text font-label text-label-sm">
                            Closed
                          </span>
                        ) : closing ? (
                          <span className="inline-flex px-2.5 py-0.5 rounded-sm bg-accent text-on-accent font-label text-label-sm">
                            Closing Soon
                          </span>
                        ) : (
                          <span className="inline-flex px-2.5 py-0.5 rounded-sm bg-soft-background border border-outline-variant text-navy font-label text-label-sm">
                            Open
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-3 whitespace-nowrap">
                        <Link
                          href={`/vacancies/${v.id}`}
                          className="font-label text-label-sm text-primary hover:text-primary-hover"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(v)}
                          className="font-label text-label-sm text-error hover:text-error/80 cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
