"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  AlertCircleIcon,
  AssignmentIcon,
  CheckCircleIcon,
  DownloadIcon,
  SearchIcon,
} from "@/components/Icons";
import {
  deleteApplication,
  downloadApplicationCV,
  fetchApplications,
  updateApplication,
  type AdminApplication,
  type AdminUser,
  type ApplicationStatus,
} from "@/lib/api";

const STATUS_LABELS: Record<ApplicationStatus, string> = {
  new: "New",
  shortlisted: "Shortlisted",
  interview: "Interview",
  rejected: "Rejected",
  hired: "Hired",
};

const STATUS_OPTIONS: ApplicationStatus[] = [
  "new",
  "shortlisted",
  "interview",
  "rejected",
  "hired",
];

function formatDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function statusBadgeClass(status: ApplicationStatus): string {
  if (status === "new") {
    return "inline-flex px-2.5 py-0.5 rounded-sm bg-primary-tint text-primary font-label text-label-sm";
  }
  if (status === "hired") {
    return "inline-flex px-2.5 py-0.5 rounded-sm bg-success-container text-on-success-container font-label text-label-sm";
  }
  if (status === "rejected") {
    return "inline-flex px-2.5 py-0.5 rounded-sm bg-error-container text-on-error-container font-label text-label-sm";
  }
  return "inline-flex px-2.5 py-0.5 rounded-sm bg-soft-background border border-outline-variant text-navy font-label text-label-sm";
}

interface ApplicationsManagerProps {
  currentUser: AdminUser;
}

export function ApplicationsManager({ currentUser }: ApplicationsManagerProps) {
  const [applications, setApplications] = useState<AdminApplication[]>([]);
  const [loading, setLoading] = useState(true);

  const [stageFilter, setStageFilter] = useState<"all" | ApplicationStatus>("all");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [editStatus, setEditStatus] = useState<ApplicationStatus>("new");
  const [editNotes, setEditNotes] = useState("");

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const canDownloadCV =
    currentUser.is_superuser ||
    currentUser.role === "admin" ||
    currentUser.role === "hr";

  useEffect(() => {
    let active = true;
    fetchApplications()
      .then((list) => {
        if (!active) return;
        setApplications(list);
        if (list[0]) {
          setSelectedId(list[0].id);
          setEditStatus(list[0].status);
          setEditNotes(list[0].notes || "");
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load applications."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const roleOptions = useMemo(() => {
    const titles = new Set<string>();
    for (const app of applications) {
      titles.add(app.vacancy_title);
    }
    return Array.from(titles).sort((a, b) => a.localeCompare(b));
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      if (stageFilter !== "all" && app.status !== stageFilter) return false;
      if (roleFilter !== "all" && app.vacancy_title !== roleFilter) return false;
      if (q) {
        const hay = `${app.name} ${app.email} ${app.phone} ${app.vacancy_title}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [applications, stageFilter, roleFilter, searchQuery]);

  const selectedApp =
    applications.find((app) => app.id === selectedId) ?? null;

  function selectApplication(app: AdminApplication) {
    setSelectedId(app.id);
    setEditStatus(app.status);
    setEditNotes(app.notes || "");
    setConfirmDelete(false);
    setError(null);
    setSuccess(null);
  }

  async function handleSaveDecision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedApp) return;
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const updated = await updateApplication(selectedApp.id, {
        status: editStatus,
        notes: editNotes.trim(),
      });
      setApplications((prev) =>
        prev.map((a) => (a.id === updated.id ? updated : a))
      );
      setSuccess("Candidate status and internal notes updated.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save decision."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!selectedApp) return;
    setDeleting(true);
    setError(null);
    setSuccess(null);
    try {
      await deleteApplication(selectedApp.id);
      const remaining = applications.filter((a) => a.id !== selectedApp.id);
      setApplications(remaining);
      setConfirmDelete(false);
      if (remaining[0]) {
        setSelectedId(remaining[0].id);
        setEditStatus(remaining[0].status);
        setEditNotes(remaining[0].notes || "");
      } else {
        setSelectedId(null);
        setEditStatus("new");
        setEditNotes("");
      }
      setSuccess(`Removed ${selectedApp.name}'s application.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete application."
      );
    } finally {
      setDeleting(false);
    }
  }

  async function handleDownloadCV() {
    if (!selectedApp) return;
    setDownloading(true);
    setError(null);
    try {
      await downloadApplicationCV(selectedApp.id, selectedApp.cv_filename);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to download CV.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <section className="flex flex-col gap-1.5 pb-6 border-b border-outline-variant">
        <span className="font-label text-label-sm text-primary uppercase tracking-wider">
          Applications
        </span>
        <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
          Candidate Applications
        </h1>
        <p className="font-body text-body-md text-muted-text">
          Filter candidates by stage, download private CVs securely, update
          hiring status, and record interview notes.
        </p>
      </section>

      {/* Filters + Table */}
      <section className="flex flex-col gap-4 pb-8 border-b border-outline-variant">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <SearchIcon className="w-4 h-4 text-muted-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                aria-label="Search applications"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search candidate or email..."
                className="pl-9 pr-3 py-1.5 rounded-sm border border-outline bg-background font-body text-body-sm text-navy placeholder:text-muted-text focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="app-stage-filter"
                className="font-label text-label-sm text-navy"
              >
                Status:
              </label>
              <select
                id="app-stage-filter"
                value={stageFilter}
                onChange={(e) =>
                  setStageFilter(e.target.value as "all" | ApplicationStatus)
                }
                className="px-3 py-1.5 rounded-sm border border-outline bg-background font-body text-body-sm text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                <option value="all">All Stages</option>
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {STATUS_LABELS[st]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="app-role-filter"
                className="font-label text-label-sm text-navy"
              >
                Vacancy:
              </label>
              <select
                id="app-role-filter"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-1.5 rounded-sm border border-outline bg-background font-body text-body-sm text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                <option value="all">All Positions</option>
                {roleOptions.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <span className="font-body text-body-sm text-muted-text">
            Showing {filteredApplications.length} application
            {filteredApplications.length === 1 ? "" : "s"}
          </span>
        </div>

        {loading ? (
          <div className="border border-outline-variant rounded-sm px-4 py-8 text-center">
            <p className="font-body text-body-sm text-muted-text">
              Loading applications...
            </p>
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="border border-outline-variant rounded-sm bg-soft-background p-10 text-center flex flex-col items-center gap-3">
            <AssignmentIcon className="w-7 h-7 text-muted-text" />
            <h2 className="font-title text-title-md text-navy">
              No matching applications
            </h2>
            <p className="font-body text-body-sm text-muted-text max-w-md">
              {applications.length === 0
                ? "No candidate applications have been submitted yet."
                : "No candidates match the selected hiring stage or search query."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto border border-outline-variant rounded-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-soft-background border-b border-outline-variant">
                <tr>
                  <th className="py-3 px-4 font-label text-label-sm text-navy">
                    Candidate
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-navy">
                    Position
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-navy">
                    Submitted
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-navy">
                    Status
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-navy text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filteredApplications.map((app) => {
                  const isSelected = app.id === selectedId;
                  return (
                    <tr
                      key={app.id}
                      className={
                        isSelected
                          ? "bg-primary-tint/40"
                          : "hover:bg-soft-background/60"
                      }
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-label text-label-md text-navy">
                            {app.name}
                          </span>
                          <span className="font-body text-body-sm text-muted-text">
                            {[app.email, app.phone].filter(Boolean).join(" · ")}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-body text-body-sm text-body-text">
                        {app.vacancy_title}
                      </td>
                      <td className="py-3.5 px-4 font-body text-body-sm text-muted-text tabular-nums">
                        {formatDate(app.applied_at)}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={statusBadgeClass(app.status)}>
                          {STATUS_LABELS[app.status] ?? app.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => selectApplication(app)}
                          className="font-label text-label-sm text-primary hover:text-primary-hover cursor-pointer"
                        >
                          {isSelected ? "Reviewing" : "Review"}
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

      {/* Application Detail View */}
      {selectedApp && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Candidate & CV Panel */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-primary uppercase">
                  Application Details
                </span>
                <h2 className="font-headline text-headline-sm text-navy">
                  {selectedApp.name} — {selectedApp.vacancy_title}
                </h2>
              </div>

              {selectedApp.cv_filename &&
                (canDownloadCV ? (
                  <button
                    type="button"
                    onClick={handleDownloadCV}
                    disabled={downloading}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-outline bg-background text-navy font-label text-label-sm hover:border-primary disabled:opacity-60 cursor-pointer"
                  >
                    <DownloadIcon className="w-4 h-4" />
                    <span>{downloading ? "Downloading..." : "Download CV"}</span>
                  </button>
                ) : (
                  <span className="font-body text-body-sm text-muted-text">
                    CV download restricted to Admin &amp; HR
                  </span>
                ))}
            </div>

            <div className="border border-outline-variant rounded-sm bg-soft-background p-6 flex flex-col gap-5">
              <div className="pb-4 border-b border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-title text-title-md text-navy">
                    {selectedApp.name}
                  </h3>
                  <p className="font-body text-body-sm text-muted-text">
                    {[selectedApp.email, selectedApp.phone]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                {selectedApp.cv_filename && (
                  <span className="font-body text-body-sm text-muted-text">
                    {selectedApp.cv_filename}
                    {selectedApp.cv_size
                      ? ` (${formatBytes(selectedApp.cv_size)})`
                      : ""}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-navy uppercase">
                  Cover Letter
                </span>
                <p className="font-body text-body-sm text-body-text whitespace-pre-line">
                  {selectedApp.cover_letter ||
                    "No cover letter provided with this application."}
                </p>
              </div>
            </div>
          </div>

          {/* Right: Hiring Status & Notes */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <h2 className="font-headline text-headline-sm text-navy">
              Review &amp; Decision
            </h2>

            {error && (
              <div
                role="alert"
                className="bg-error-container text-on-error-container rounded-sm px-4 py-3 flex items-center gap-2.5"
              >
                <AlertCircleIcon className="w-[18px] h-[18px] shrink-0" />
                <span className="font-body text-body-sm">{error}</span>
              </div>
            )}

            {success && (
              <div
                role="status"
                className="bg-success-container text-on-success-container rounded-sm px-4 py-3 flex items-center gap-2.5"
              >
                <CheckCircleIcon className="w-[18px] h-[18px] shrink-0" />
                <span className="font-body text-body-sm">{success}</span>
              </div>
            )}

            {confirmDelete && (
              <div
                role="alertdialog"
                className="border border-error bg-error-container text-on-error-container rounded-sm p-4 flex flex-col gap-3"
              >
                <span className="font-body text-body-sm">
                  Remove {selectedApp.name}&apos;s application permanently?
                </span>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-3 py-1 rounded-sm border border-outline bg-background text-navy font-label text-label-sm cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleting}
                    className="px-3 py-1 rounded-sm bg-error text-on-primary font-label text-label-sm disabled:opacity-60 cursor-pointer"
                  >
                    {deleting ? "Deleting..." : "Confirm Delete"}
                  </button>
                </div>
              </div>
            )}

            <form
              onSubmit={handleSaveDecision}
              className="flex flex-col gap-4"
            >
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="cand-status"
                  className="font-label text-label-sm text-navy"
                >
                  Hiring Stage
                </label>
                <select
                  id="cand-status"
                  value={editStatus}
                  onChange={(e) =>
                    setEditStatus(e.target.value as ApplicationStatus)
                  }
                  className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {STATUS_LABELS[st]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="cand-notes"
                  className="font-label text-label-sm text-navy"
                >
                  Internal Review Notes
                </label>
                <textarea
                  id="cand-notes"
                  rows={4}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Add technical screening notes or interview feedback..."
                  className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>

              <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="font-label text-label-sm text-error hover:underline cursor-pointer"
                >
                  Delete Application
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {saving ? "Saving..." : "Save Decision"}
                </button>
              </div>
            </form>
          </div>
        </section>
      )}
    </div>
  );
}
