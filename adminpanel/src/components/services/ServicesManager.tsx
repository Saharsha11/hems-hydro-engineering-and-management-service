"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  AlertCircleIcon,
  CheckCircleIcon,
  PlusIcon,
  UploadIcon,
} from "@/components/Icons";
import {
  createService,
  deleteService,
  fetchServices,
  updateService,
  type AdminService,
} from "@/lib/api";

function getImageName(url: string | null, selectedFile: File | null) {
  if (selectedFile) return selectedFile.name;
  if (!url) return "No image uploaded";
  return url.split("/").pop() || "service-image";
}

export function ServicesManager() {
  const formRef = useRef<HTMLElement | null>(null);

  const [services, setServices] = useState<AdminService[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [sortOrder, setSortOrder] = useState("1");
  const [isPublished, setIsPublished] = useState(true);
  const [description, setDescription] = useState("");
  const [tasksText, setTasksText] = useState("");
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchServices()
      .then((list) => {
        if (!active) return;
        setServices(list);
        if (list.length > 0) {
          populateForm(list[0]);
        } else {
          setSortOrder("1");
        }
      })
      .catch((err) => {
        if (active) {
          setErrorMessage(
            err instanceof Error ? err.message : "Failed to load services."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function clearPreview() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setSelectedFile(null);
  }

  function populateForm(service: AdminService) {
    clearPreview();
    setEditingId(service.id);
    setTitle(service.title);
    setSortOrder(String(service.sort_order));
    setIsPublished(service.is_published);
    setDescription(service.description);
    setTasksText((service.key_tasks ?? []).join("\n"));
    setCurrentImage(service.image);
    setSavedMessage(null);
    setErrorMessage(null);
  }

  function startNewService() {
    clearPreview();
    setEditingId(null);
    setTitle("");
    setSortOrder(String(services.length + 1));
    setIsPublished(true);
    setDescription("");
    setTasksText("");
    setCurrentImage(null);
    setSavedMessage(null);
    setErrorMessage(null);
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  function handleEditClick(service: AdminService) {
    populateForm(service);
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
      setErrorMessage("Service title is required.");
      setSavedMessage(null);
      return;
    }

    setSaving(true);
    setErrorMessage(null);
    setSavedMessage(null);

    const keyTasks = tasksText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const formData = new FormData();
    formData.append("title", trimmedTitle);
    formData.append("description", description.trim());
    formData.append("sort_order", String(Math.max(0, Number(sortOrder) || 0)));
    formData.append("is_published", isPublished ? "true" : "false");
    formData.append("key_tasks", JSON.stringify(keyTasks));
    if (selectedFile) {
      formData.append("image", selectedFile);
    }

    try {
      if (editingId !== null) {
        const updated = await updateService(editingId, formData);
        setServices((prev) =>
          prev
            .map((item) => (item.id === updated.id ? updated : item))
            .sort((a, b) => a.sort_order - b.sort_order || a.title.localeCompare(b.title))
        );
        populateForm(updated);
        setSavedMessage("Service record updated.");
      } else {
        const created = await createService(formData);
        setServices((prev) =>
          [...prev, created].sort(
            (a, b) => a.sort_order - b.sort_order || a.title.localeCompare(b.title)
          )
        );
        populateForm(created);
        setSavedMessage("New service added.");
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not save service."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(service: AdminService) {
    if (!window.confirm(`Delete "${service.title}"?`)) return;
    setErrorMessage(null);
    setSavedMessage(null);
    try {
      await deleteService(service.id);
      const remaining = services.filter((item) => item.id !== service.id);
      setServices(remaining);
      if (editingId === service.id) {
        if (remaining.length > 0) {
          populateForm(remaining[0]);
        } else {
          startNewService();
        }
      }
      setSavedMessage(`Deleted "${service.title}".`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not delete service."
      );
    }
  }

  const displayedImage =
    previewUrl || currentImage || "/images/project_pumped_storage.jpg";

  return (
    <>
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-outline-variant">
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-primary uppercase tracking-wider">
            Services
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
            Engineering Services
          </h1>
          <p className="font-body text-body-md text-muted-text">
            Manage service rows, descriptions, key tasks, and display order on
            the public Services page.
          </p>
        </div>

        <button
          type="button"
          onClick={startNewService}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover transition-colors self-start lg:self-auto cursor-pointer"
        >
          <PlusIcon className="w-[18px] h-[18px]" />
          <span>Add Service</span>
        </button>
      </section>

      {/* Services Table */}
      <section className="flex flex-col gap-4 pb-8 border-b border-outline-variant">
        <div className="overflow-x-auto border border-outline-variant rounded-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-soft-background border-b border-outline-variant">
              <tr>
                <th className="py-3 px-4 font-label text-label-sm text-navy w-16">
                  Order
                </th>
                <th className="py-3 px-4 font-label text-label-sm text-navy">
                  Service Name
                </th>
                <th className="py-3 px-4 font-label text-label-sm text-navy">
                  Key Tasks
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
                    colSpan={5}
                    className="py-6 px-4 font-body text-body-sm text-muted-text"
                  >
                    Loading services...
                  </td>
                </tr>
              ) : services.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-6 px-4 font-body text-body-sm text-muted-text"
                  >
                    No services yet. Use the form below to add your first
                    engineering service.
                  </td>
                </tr>
              ) : (
                services.map((service) => (
                  <tr key={service.id}>
                    <td className="py-3.5 px-4 font-body text-body-sm text-muted-text tabular-nums">
                      {String(service.sort_order).padStart(2, "0")}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col">
                        <span className="font-label text-label-md text-navy">
                          {service.title}
                        </span>
                        <span className="font-body text-body-sm text-muted-text line-clamp-1">
                          {service.description || "No description"}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-body text-body-sm text-body-text">
                      {service.key_tasks.length} task
                      {service.key_tasks.length === 1 ? "" : "s"} listed
                    </td>
                    <td className="py-3.5 px-4">
                      {service.is_published ? (
                        <span className="inline-flex px-2.5 py-0.5 rounded-sm bg-soft-background border border-outline-variant text-navy font-label text-label-sm">
                          Published
                        </span>
                      ) : (
                        <span className="inline-flex px-2.5 py-0.5 rounded-sm bg-accent text-on-accent font-label text-label-sm">
                          Draft
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-3">
                      <button
                        type="button"
                        onClick={() => handleEditClick(service)}
                        className="font-label text-label-sm text-primary hover:text-primary-hover cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(service)}
                        className="font-label text-label-sm text-muted-text hover:text-error cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add / Edit Service Form */}
      <section
        ref={formRef}
        id="service-form-section"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 scroll-mt-10"
      >
        <div className="lg:col-span-4 flex flex-col gap-2">
          <span className="font-label text-label-sm text-primary uppercase">
            {editingId !== null ? "Edit Service" : "Add Service"}
          </span>
          <h2 className="font-headline text-headline-sm text-navy truncate">
            {title.trim() || "New Engineering Service"}
          </h2>
          <p className="font-body text-body-sm text-muted-text">
            Each service renders as an alternating photo-and-text row on the
            Services page with key tasks and an Enquire link.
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

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="sm:col-span-2 flex flex-col gap-1.5">
              <label
                htmlFor="svc-title"
                className="font-label text-label-sm text-navy"
              >
                Service Title
              </label>
              <input
                id="svc-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Hydropower Engineering"
                className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="svc-status"
                className="font-label text-label-sm text-navy"
              >
                Status
              </label>
              <select
                id="svc-status"
                value={isPublished ? "published" : "draft"}
                onChange={(e) => setIsPublished(e.target.value === "published")}
                className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="svc-order"
                className="font-label text-label-sm text-navy"
              >
                Sort Order
              </label>
              <input
                id="svc-order"
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="svc-desc"
              className="font-label text-label-sm text-navy"
            >
              Description
            </label>
            <textarea
              id="svc-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief overview of this engineering discipline..."
              className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="svc-tasks"
              className="font-label text-label-sm text-navy"
            >
              Key Tasks (one per line)
            </label>
            <textarea
              id="svc-tasks"
              rows={4}
              value={tasksText}
              onChange={(e) => setTasksText(e.target.value)}
              placeholder="Enter one deliverable per line..."
              className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="flex items-center gap-3">
              <img
                src={displayedImage}
                alt="Service preview"
                className="w-20 h-14 object-cover rounded-sm border border-outline-variant shrink-0"
              />
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="font-label text-label-sm text-navy">
                  Row Photograph
                </span>
                <span className="font-body text-body-sm text-muted-text truncate">
                  {getImageName(currentImage, selectedFile)}
                </span>
              </div>
            </div>
            <div className="flex sm:justify-end">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-sm border border-outline bg-background font-label text-label-sm text-navy hover:border-primary cursor-pointer transition-colors">
                <UploadIcon className="w-4 h-4" />
                <span>Replace Photo</span>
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
              onClick={startNewService}
              className="px-4 py-2 rounded-sm border border-outline bg-background text-navy font-label text-label-sm hover:border-primary transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
            >
              {saving ? "Saving..." : "Save Service"}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
