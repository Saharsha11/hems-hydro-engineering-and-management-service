"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  AlertCircleIcon,
  CheckCircleIcon,
  PlusIcon,
  UploadIcon,
} from "@/components/Icons";
import {
  createProject,
  deleteProject,
  fetchProjects,
  updateProject,
  type AdminProject,
} from "@/lib/api";

const WEBSITE_HOME_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

const PROJECT_TYPES = ["Hydropower", "Dam Safety", "Water Supply", "SCADA"];

function getImageName(url: string | null, file: File | null) {
  if (file) return file.name;
  if (!url) return "No photo uploaded";
  return url.split("/").pop() || "cover-image";
}

export function ProjectsManager() {
  const formRef = useRef<HTMLElement | null>(null);

  const [projects, setProjects] = useState<AdminProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [client, setClient] = useState("");
  const [projectType, setProjectType] = useState("Hydropower");
  const [capacity, setCapacity] = useState("");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [status, setStatus] = useState<"completed" | "ongoing">("completed");
  const [overview, setOverview] = useState("");
  const [scope, setScope] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);

  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const applyProjectToForm = useCallback((project: AdminProject) => {
    setSelectedFile(null);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setEditingId(project.id);
    setTitle(project.title);
    setLocation(project.location);
    setClient(project.client);
    setProjectType(project.type || "Hydropower");
    setCapacity(project.capacity);
    setYear(project.year ? String(project.year) : "");
    setStatus(project.status);
    setOverview(project.overview);
    setScope(project.scope);
    setIsFeatured(project.is_featured);
    setIsPublished(project.is_published);
    setCurrentImage(project.cover_image);
    setSavedMessage(null);
    setErrorMessage(null);
  }, []);

  useEffect(() => {
    let active = true;
    fetchProjects()
      .then((list) => {
        if (!active) return;
        setProjects(list);
        if (list.length > 0) {
          applyProjectToForm(list[0]);
        }
      })
      .catch((err) => {
        if (active) {
          setErrorMessage(
            err instanceof Error ? err.message : "Failed to load projects."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [applyProjectToForm]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function startNewProject() {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setEditingId(null);
    setTitle("");
    setLocation("");
    setClient("");
    setProjectType("Hydropower");
    setCapacity("");
    setYear(String(new Date().getFullYear()));
    setStatus("ongoing");
    setOverview("");
    setScope("");
    setIsFeatured(false);
    setIsPublished(true);
    setCurrentImage(null);
    setSavedMessage(null);
    setErrorMessage(null);
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setErrorMessage("Project name is required.");
      setSavedMessage(null);
      return;
    }

    setSaving(true);
    setErrorMessage(null);
    setSavedMessage(null);

    const formData = new FormData();
    formData.append("title", trimmedTitle);
    formData.append("location", location.trim());
    formData.append("client", client.trim());
    formData.append("type", projectType);
    formData.append("capacity", capacity.trim());
    if (year.trim()) {
      formData.append("year", year.trim());
    }
    formData.append("status", status);
    formData.append("overview", overview.trim());
    formData.append("scope", scope.trim());
    formData.append("is_featured", isFeatured ? "true" : "false");
    formData.append("is_published", isPublished ? "true" : "false");
    if (selectedFile) {
      formData.append("cover_image", selectedFile);
    }

    try {
      if (editingId !== null) {
        const updated = await updateProject(editingId, formData);
        setProjects((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
        applyProjectToForm(updated);
        setSavedMessage("Project saved to portfolio.");
      } else {
        const created = await createProject(formData);
        setProjects((prev) => [created, ...prev]);
        applyProjectToForm(created);
        setSavedMessage("New project added to portfolio.");
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not save project."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(project: AdminProject) {
    if (!window.confirm(`Delete "${project.title}"?`)) return;
    setErrorMessage(null);
    setSavedMessage(null);
    try {
      await deleteProject(project.id);
      const remaining = projects.filter((item) => item.id !== project.id);
      setProjects(remaining);
      if (editingId === project.id) {
        if (remaining.length > 0) {
          applyProjectToForm(remaining[0]);
        } else {
          startNewProject();
        }
      }
      setSavedMessage(`Deleted "${project.title}".`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not delete project."
      );
    }
  }

  const visibleProjects = projects.filter((project) => {
    const matchesType = typeFilter === "all" || project.type === typeFilter;
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "missing-photo" && !project.cover_image) ||
      (statusFilter === "draft" && !project.is_published) ||
      project.status === statusFilter;
    return matchesType && matchesStatus;
  });

  const displayedImage =
    previewUrl || currentImage || "/images/project_pumped_storage.jpg";

  const inputCls =
    "w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none";

  return (
    <>
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-outline-variant">
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-primary uppercase tracking-wider">
            Projects
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
            Project Portfolio
          </h1>
          <p className="font-body text-body-md text-muted-text">
            Filter, edit, and publish hydropower, dam safety, water supply, and
            SCADA case studies.
          </p>
        </div>

        <button
          type="button"
          onClick={startNewProject}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover transition-colors self-start lg:self-auto cursor-pointer"
        >
          <PlusIcon className="w-[18px] h-[18px]" />
          <span>Add Project</span>
        </button>
      </section>

      {/* Filters + Table */}
      <section className="flex flex-col gap-5 pb-8 border-b border-outline-variant">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label
                htmlFor="filter-category"
                className="font-label text-label-sm text-navy"
              >
                Type:
              </label>
              <select
                id="filter-category"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-3 py-1.5 rounded-sm border border-outline bg-background font-body text-body-sm text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                <option value="all">All Types</option>
                {PROJECT_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label
                htmlFor="filter-status"
                className="font-label text-label-sm text-navy"
              >
                Status:
              </label>
              <select
                id="filter-status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-1.5 rounded-sm border border-outline bg-background font-body text-body-sm text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="completed">Completed</option>
                <option value="ongoing">Ongoing</option>
                <option value="draft">Draft</option>
                <option value="missing-photo">Missing Photo</option>
              </select>
            </div>
          </div>
          <span className="font-body text-body-sm text-muted-text tabular-nums">
            Showing {visibleProjects.length} project
            {visibleProjects.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="overflow-x-auto border border-outline-variant rounded-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-soft-background border-b border-outline-variant">
              <tr>
                <th className="py-3 px-4 font-label text-label-sm text-navy">
                  Project
                </th>
                <th className="py-3 px-4 font-label text-label-sm text-navy">
                  Type
                </th>
                <th className="py-3 px-4 font-label text-label-sm text-navy">
                  Capacity / Scope
                </th>
                <th className="py-3 px-4 font-label text-label-sm text-navy">
                  Year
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
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-6 px-4 font-body text-body-sm text-muted-text"
                  >
                    Loading projects...
                  </td>
                </tr>
              ) : visibleProjects.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-6 px-4 font-body text-body-sm text-muted-text"
                  >
                    No projects match the current filters.
                  </td>
                </tr>
              ) : (
                visibleProjects.map((project) => (
                  <tr key={project.id}>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            project.cover_image ||
                            "/images/project_pumped_storage.jpg"
                          }
                          alt={project.title}
                          className="w-12 h-9 object-cover rounded-sm border border-outline-variant shrink-0"
                        />
                        <div className="flex flex-col">
                          <span className="font-label text-label-md text-navy">
                            {project.title}
                          </span>
                          <span className="font-body text-body-sm text-muted-text">
                            {project.location || "Location pending"}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-body text-body-sm text-body-text">
                      {project.type || "—"}
                    </td>
                    <td className="py-3.5 px-4 font-body text-body-sm text-body-text">
                      {project.capacity || "—"}
                    </td>
                    <td className="py-3.5 px-4 font-body text-body-sm text-muted-text tabular-nums">
                      {project.year ?? "—"}
                    </td>
                    <td className="py-3.5 px-4">
                      {!project.cover_image ? (
                        <span className="inline-flex px-2.5 py-0.5 rounded-sm bg-accent text-on-accent font-label text-label-sm">
                          Missing Photo
                        </span>
                      ) : project.status === "ongoing" ? (
                        <span className="inline-flex px-2.5 py-0.5 rounded-sm bg-primary-tint text-primary font-label text-label-sm">
                          Ongoing
                        </span>
                      ) : (
                        <span className="inline-flex px-2.5 py-0.5 rounded-sm bg-soft-background border border-outline-variant text-navy font-label text-label-sm">
                          Completed
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          applyProjectToForm(project);
                          formRef.current?.scrollIntoView({ behavior: "smooth" });
                        }}
                        className="font-label text-label-sm text-primary hover:text-primary-hover cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(project)}
                        className="font-label text-label-sm text-muted-text hover:text-error cursor-pointer"
                      >
                        Delete
                      </button>
                      <a
                        href={`${WEBSITE_HOME_URL}/projects/${project.slug}`}
                        className="font-label text-label-sm text-muted-text hover:text-navy"
                      >
                        View
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add / Edit Project Form */}
      <section
        ref={formRef}
        id="project-form-section"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 scroll-mt-10"
      >
        <div className="lg:col-span-4 flex flex-col gap-2">
          <span className="font-label text-label-sm text-primary uppercase">
            {editingId !== null ? "Edit Project" : "Add Project"}
          </span>
          <h2 className="font-headline text-headline-sm text-navy">
            {title.trim() || "New Engineering Project"}
          </h2>
          <p className="font-body text-body-sm text-muted-text">
            Fields populate the Projects grid card and the Project Detail facts
            panel.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 flex flex-col gap-5"
        >
          {savedMessage && (
            <div
              role="status"
              className="bg-success-container text-on-success-container rounded-sm px-4 py-3 flex items-center gap-2.5"
            >
              <CheckCircleIcon className="w-[18px] h-[18px] shrink-0" />
              <span className="font-body text-body-sm">{savedMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="bg-error-container text-on-error-container rounded-sm px-4 py-3 flex items-center gap-2.5"
            >
              <AlertCircleIcon className="w-[18px] h-[18px] shrink-0" />
              <span className="font-body text-body-sm">{errorMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="pf-name"
                className="font-label text-label-sm text-navy"
              >
                Project Name
              </label>
              <input
                id="pf-name"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Upper Trishuli-3B Peaking Hydro"
                className={inputCls}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="pf-location"
                className="font-label text-label-sm text-navy"
              >
                Location
              </label>
              <input
                id="pf-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Rasuwa & Nuwakot Districts, Nepal"
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="pf-type"
                className="font-label text-label-sm text-navy"
              >
                Project Type
              </label>
              <select
                id="pf-type"
                value={projectType}
                onChange={(e) => setProjectType(e.target.value)}
                className={inputCls}
              >
                {PROJECT_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="pf-capacity"
                className="font-label text-label-sm text-navy"
              >
                Capacity
              </label>
              <input
                id="pf-capacity"
                type="text"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                placeholder="e.g. 37 MW"
                className={inputCls}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="pf-year"
                className="font-label text-label-sm text-navy"
              >
                Year
              </label>
              <input
                id="pf-year"
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="2026"
                className={`${inputCls} tabular-nums`}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="pf-status"
                className="font-label text-label-sm text-navy"
              >
                Status
              </label>
              <select
                id="pf-status"
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as "completed" | "ongoing")
                }
                className={inputCls}
              >
                <option value="completed">Completed</option>
                <option value="ongoing">Ongoing</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="pf-client"
                className="font-label text-label-sm text-navy"
              >
                Client
              </label>
              <input
                id="pf-client"
                type="text"
                value={client}
                onChange={(e) => setClient(e.target.value)}
                placeholder="e.g. Nepal Electricity Authority"
                className={inputCls}
              />
            </div>
            <div className="flex items-center gap-6 pt-5">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="rounded-sm border-outline text-primary focus:ring-primary"
                />
                <span className="font-label text-label-sm text-navy">
                  Featured
                </span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="rounded-sm border-outline text-primary focus:ring-primary"
                />
                <span className="font-label text-label-sm text-navy">
                  Published
                </span>
              </label>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="pf-overview"
              className="font-label text-label-sm text-navy"
            >
              Overview
            </label>
            <textarea
              id="pf-overview"
              rows={3}
              value={overview}
              onChange={(e) => setOverview(e.target.value)}
              placeholder="Project summary and engineering context..."
              className={inputCls}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="pf-scope"
              className="font-label text-label-sm text-navy"
            >
              Scope of Work
            </label>
            <textarea
              id="pf-scope"
              rows={2}
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              placeholder="Detailed engineering, supervision, modeling..."
              className={inputCls}
            />
          </div>

          {/* Photo Upload */}
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-navy">
              Site Photograph
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-5 flex items-center gap-3 p-3 border border-outline-variant rounded-sm bg-soft-background">
                <img
                  src={displayedImage}
                  alt="Project cover preview"
                  className="w-16 h-12 object-cover rounded-sm border border-outline-variant shrink-0"
                />
                <div className="flex flex-col min-w-0">
                  <span className="font-label text-label-sm text-navy truncate">
                    {getImageName(currentImage, selectedFile)}
                  </span>
                  <span className="font-body text-body-sm text-muted-text">
                    Primary cover photo
                  </span>
                </div>
              </div>
              <label className="sm:col-span-7 border border-dashed border-outline rounded-sm bg-soft-background px-4 py-4 flex items-center justify-center gap-2.5 cursor-pointer hover:border-primary transition-colors">
                <UploadIcon className="w-5 h-5 text-primary shrink-0" />
                <span className="font-body text-body-sm text-navy">
                  Upload new site photo (JPG or PNG, max 5 MB)
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-outline-variant flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={startNewProject}
              className="px-4 py-2 rounded-sm border border-outline bg-background text-navy font-label text-label-sm hover:border-primary transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
            >
              {saving ? "Saving..." : "Save Project"}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
