"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  AlertCircleIcon,
  CheckCircleIcon,
  PlusIcon,
  WarningIcon,
  WorkIcon,
} from "@/components/Icons";
import {
  createVacancy,
  deleteVacancy,
  fetchVacancies,
  updateVacancy,
  type AdminVacancy,
  type VacancyStatus,
} from "@/lib/api";

type StatusTab = "all" | "open" | "closing" | "draft" | "closed";

const DEPARTMENT_OPTIONS = [
  "Hydropower",
  "Dam Safety",
  "Hydrology",
  "Site Supervision",
  "SCADA & Automation",
  "Water Supply & Sanitation",
  "Administration & HR",
];

const JOB_TYPE_OPTIONS = ["Full-time", "Contract", "Consultancy", "Part-time"];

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
  const [vacancies, setVacancies] = useState<AdminVacancy[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<StatusTab>("all");

  const [pendingDelete, setPendingDelete] = useState<AdminVacancy | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("Hydropower");
  const [location, setLocation] = useState("Mid-Baneshwor, Kathmandu");
  const [jobType, setJobType] = useState("Full-time");
  const [openings, setOpenings] = useState(1);
  const [salary, setSalary] = useState("");
  const [deadline, setDeadline] = useState("");
  const [status, setStatus] = useState<VacancyStatus>("open");
  const [overview, setOverview] = useState("");
  const [responsibilities, setResponsibilities] = useState("");
  const [requirements, setRequirements] = useState("");
  const [qualifications, setQualifications] = useState("");
  const [benefits, setBenefits] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const formRef = useRef<HTMLElement | null>(null);

  const populateForm = useCallback((vacancy: AdminVacancy | null) => {
    if (!vacancy) {
      setEditingId(null);
      setTitle("");
      setDepartment("Hydropower");
      setLocation("Mid-Baneshwor, Kathmandu");
      setJobType("Full-time");
      setOpenings(1);
      setSalary("");
      setDeadline("");
      setStatus("open");
      setOverview("");
      setResponsibilities("");
      setRequirements("");
      setQualifications("");
      setBenefits("");
      return;
    }
    setEditingId(vacancy.id);
    setTitle(vacancy.title);
    setDepartment(vacancy.department || "Hydropower");
    setLocation(vacancy.location || "");
    setJobType(vacancy.job_type || "Full-time");
    setOpenings(vacancy.openings || 1);
    setSalary(vacancy.salary || "");
    setDeadline(vacancy.deadline || "");
    setStatus(vacancy.status);
    setOverview(vacancy.overview || "");
    setResponsibilities(vacancy.responsibilities || "");
    setRequirements(vacancy.requirements || "");
    setQualifications(vacancy.qualifications || "");
    setBenefits(vacancy.benefits || "");
  }, []);

  useEffect(() => {
    let active = true;
    fetchVacancies()
      .then((list) => {
        if (!active) return;
        setVacancies(list);
        if (list[0]) populateForm(list[0]);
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
  }, [populateForm]);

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

  function startNewVacancy() {
    populateForm(null);
    setError(null);
    setSuccess(null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function startEditVacancy(vacancy: AdminVacancy) {
    populateForm(vacancy);
    setError(null);
    setSuccess(null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleConfirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    setError(null);
    setSuccess(null);
    try {
      await deleteVacancy(pendingDelete.id);
      const remaining = vacancies.filter((v) => v.id !== pendingDelete.id);
      setVacancies(remaining);
      if (editingId === pendingDelete.id) {
        populateForm(remaining[0] ?? null);
      }
      setSuccess(`Deleted "${pendingDelete.title}".`);
      setPendingDelete(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete vacancy."
      );
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle || !deadline.trim()) {
      setError(
        "Please enter a position title and application deadline before saving."
      );
      setSuccess(null);
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    const payload = {
      title: trimmedTitle,
      department,
      location: location.trim(),
      job_type: jobType,
      openings: Math.max(1, Number(openings) || 1),
      salary: salary.trim(),
      deadline: deadline.trim() || null,
      status,
      overview: overview.trim(),
      responsibilities: responsibilities.trim(),
      requirements: requirements.trim(),
      qualifications: qualifications.trim(),
      benefits: benefits.trim(),
    };

    try {
      if (editingId !== null) {
        const updated = await updateVacancy(editingId, payload);
        setVacancies((prev) =>
          prev.map((v) => (v.id === updated.id ? updated : v))
        );
        populateForm(updated);
        setSuccess("Vacancy saved and synced to the Careers page.");
      } else {
        const created = await createVacancy(payload);
        setVacancies((prev) => [created, ...prev]);
        populateForm(created);
        setSuccess("Vacancy posted and synced to the Careers page.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save vacancy.");
    } finally {
      setSaving(false);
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

        <button
          type="button"
          onClick={startNewVacancy}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover transition-colors self-start lg:self-auto cursor-pointer"
        >
          <PlusIcon className="w-[18px] h-[18px]" />
          <span>Post Vacancy</span>
        </button>
      </section>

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
      <section className="flex flex-col gap-4 pb-8 border-b border-outline-variant">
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
                      className={
                        editingId === v.id
                          ? "bg-primary-tint/40"
                          : "hover:bg-soft-background/60"
                      }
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
                        <button
                          type="button"
                          onClick={() => startEditVacancy(v)}
                          className="font-label text-label-sm text-primary hover:text-primary-hover cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(v)}
                          className="font-label text-label-sm text-muted-text hover:text-error cursor-pointer"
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

      {/* Add / Edit Vacancy Form */}
      <section
        ref={formRef}
        id="vacancy-form-section"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8"
      >
        <div className="lg:col-span-4 flex flex-col gap-2">
          <span className="font-label text-label-sm text-primary uppercase">
            {editingId !== null ? "Edit Vacancy" : "Post Vacancy"}
          </span>
          <h2 className="font-headline text-headline-sm text-navy">
            {editingId !== null
              ? title || "Selected Position"
              : "New Open Position"}
          </h2>
          <p className="font-body text-body-sm text-muted-text">
            Open vacancies within 14 days of their deadline automatically
            receive an amber Closing Soon tag. Vacancies with existing
            applications cannot be deleted — set them to Closed instead.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 flex flex-col gap-5"
          noValidate
        >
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="vf-title"
                className="font-label text-label-sm text-navy"
              >
                Position Title *
              </label>
              <input
                id="vf-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Senior Hydraulic Engineer"
                className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="vf-dept"
                className="font-label text-label-sm text-navy"
              >
                Department
              </label>
              <select
                id="vf-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                {DEPARTMENT_OPTIONS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="vf-loc"
                className="font-label text-label-sm text-navy"
              >
                Location
              </label>
              <input
                id="vf-loc"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Mid-Baneshwor, Kathmandu"
                className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="vf-type"
                className="font-label text-label-sm text-navy"
              >
                Job Type
              </label>
              <select
                id="vf-type"
                value={jobType}
                onChange={(e) => setJobType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                {JOB_TYPE_OPTIONS.map((jt) => (
                  <option key={jt} value={jt}>
                    {jt}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="vf-openings"
                className="font-label text-label-sm text-navy"
              >
                Openings
              </label>
              <input
                id="vf-openings"
                type="number"
                min={1}
                value={openings}
                onChange={(e) => setOpenings(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="vf-deadline"
                className="font-label text-label-sm text-navy"
              >
                Deadline *
              </label>
              <input
                id="vf-deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="vf-salary"
                className="font-label text-label-sm text-navy"
              >
                Salary / Package (optional)
              </label>
              <input
                id="vf-salary"
                type="text"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                placeholder="e.g. Negotiable / NPR 80,000 – 120,000"
                className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="vf-status"
                className="font-label text-label-sm text-navy"
              >
                Status
              </label>
              <select
                id="vf-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as VacancyStatus)}
                className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                <option value="draft">Draft</option>
                <option value="open">Open</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="vf-overview"
              className="font-label text-label-sm text-navy"
            >
              Overview
            </label>
            <textarea
              id="vf-overview"
              rows={2}
              value={overview}
              onChange={(e) => setOverview(e.target.value)}
              placeholder="Short summary of the role..."
              className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="vf-responsibilities"
              className="font-label text-label-sm text-navy"
            >
              Role Responsibilities
            </label>
            <textarea
              id="vf-responsibilities"
              rows={3}
              value={responsibilities}
              onChange={(e) => setResponsibilities(e.target.value)}
              placeholder="Lead hydraulic design of intakes, desanding basins, spillways, and surge tanks..."
              className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="vf-requirements"
                className="font-label text-label-sm text-navy"
              >
                Requirements
              </label>
              <textarea
                id="vf-requirements"
                rows={3}
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="Required experience, software, and licensing..."
                className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="vf-qualifications"
                className="font-label text-label-sm text-navy"
              >
                Qualifications
              </label>
              <textarea
                id="vf-qualifications"
                rows={3}
                value={qualifications}
                onChange={(e) => setQualifications(e.target.value)}
                placeholder="Bachelor's or Master's in Civil/Hydropower Engineering..."
                className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="vf-benefits"
              className="font-label text-label-sm text-navy"
            >
              Benefits
            </label>
            <textarea
              id="vf-benefits"
              rows={2}
              value={benefits}
              onChange={(e) => setBenefits(e.target.value)}
              placeholder="Field allowance, medical insurance, annual leave..."
              className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div className="pt-4 border-t border-outline-variant flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                populateForm(null);
                setError(null);
                setSuccess(null);
              }}
              className="px-4 py-2 rounded-sm border border-outline bg-background text-navy font-label text-label-sm hover:border-primary transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
            >
              {saving ? "Saving..." : "Save Vacancy"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
