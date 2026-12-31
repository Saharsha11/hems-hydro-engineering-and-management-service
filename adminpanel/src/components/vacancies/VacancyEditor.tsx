"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircleIcon, ArrowBackIcon } from "@/components/Icons";
import { useToast } from "@/components/ui/ToastProvider";
import {
  createVacancy,
  fetchVacancy,
  updateVacancy,
  type VacancyStatus,
} from "@/lib/api";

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

interface VacancyEditorProps {
  vacancyId: number | null;
}

export function VacancyEditor({ vacancyId }: VacancyEditorProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const isEditing = vacancyId !== null;

  const [loading, setLoading] = useState(isEditing);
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

  useEffect(() => {
    if (vacancyId === null) return;
    let active = true;
    fetchVacancy(vacancyId)
      .then((v) => {
        if (!active) return;
        setTitle(v.title);
        setDepartment(v.department || "Hydropower");
        setLocation(v.location || "");
        setJobType(v.job_type || "Full-time");
        setOpenings(v.openings || 1);
        setSalary(v.salary || "");
        setDeadline(v.deadline || "");
        setStatus(v.status);
        setOverview(v.overview || "");
        setResponsibilities(v.responsibilities || "");
        setRequirements(v.requirements || "");
        setQualifications(v.qualifications || "");
        setBenefits(v.benefits || "");
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load vacancy.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [vacancyId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle || !deadline.trim()) {
      setError(
        "Please enter a position title and application deadline before saving."
      );
      return;
    }

    setSaving(true);
    setError(null);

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
      if (vacancyId !== null) {
        await updateVacancy(vacancyId, payload);
        showToast("Vacancy saved and synced to the Careers page.", "success");
      } else {
        const created = await createVacancy(payload);
        showToast("Vacancy posted successfully.", "success");
        router.push(`/vacancies/${created.id}`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save vacancy.";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center">
        <p className="font-body text-body-md text-muted-text">
          Loading vacancy...
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4 pb-6 border-b border-outline-variant">
        <Link
          href="/vacancies"
          className="inline-flex items-center gap-1.5 font-label text-label-sm text-primary hover:text-primary-hover self-start"
        >
          <ArrowBackIcon className="w-4 h-4" />
          <span>Back to Vacancies</span>
        </Link>

        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-primary uppercase tracking-wider">
            {isEditing ? "Edit Vacancy" : "Post Vacancy"}
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
            {isEditing ? title || "Edit Position" : "New Open Position"}
          </h1>
          <p className="font-body text-body-md text-muted-text">
            Open vacancies within 14 days of their deadline automatically
            receive an amber Closing Soon tag.
          </p>
        </div>
      </section>

      <form
        onSubmit={handleSubmit}
        className="w-full flex flex-col gap-5"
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
          <Link
            href="/vacancies"
            className="px-4 py-2 rounded-sm border border-outline bg-background text-navy font-label text-label-sm hover:border-primary transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
          >
            {saving ? "Saving..." : isEditing ? "Save Changes" : "Post Vacancy"}
          </button>
        </div>
      </form>
    </div>
  );
}
