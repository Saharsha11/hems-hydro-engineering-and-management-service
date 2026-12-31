"use client";

import { useEffect, useState } from "react";
import {
  AlertCircleIcon,
  ExternalLinkIcon,
  UploadIcon,
} from "@/components/Icons";
import { useToast } from "@/components/ui/ToastProvider";
import {
  API_BASE_URL,
  fetchPageSections,
  savePageSection,
  uploadPageImage,
} from "@/lib/api";

function resolveImagePreview(value: string | undefined): string {
  if (!value) return "";
  if (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("blob:")
  ) {
    return value;
  }
  if (value.startsWith("/media/")) {
    return `${API_BASE_URL}${value}`;
  }
  return value;
}

const WEBSITE_HOME_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

type PageKey = "home" | "about" | "contact";

const PAGE_TABS: { key: PageKey; label: string; previewPath: string }[] = [
  { key: "home", label: "Home Page", previewPath: "/" },
  { key: "about", label: "About Page", previewPath: "/about" },
  { key: "contact", label: "Contact Page", previewPath: "/contact" },
];

const DEFAULT_SECTIONS: Record<PageKey, Record<string, Record<string, string>>> = {
  home: {
    hero: {
      headline:
        "Hydro Engineering & Water Infrastructure for Nepal’s River Basins",
      subheadline:
        "Established in 2017, Hydro Engineering and Management Service Pvt. Ltd. delivers civil, hydraulic, and watershed engineering across Nepal.",
      cta_label: "Discuss a Project",
      image: "/images/hero_hydro_dam.avif",
    },
    about: {
      headline:
        "Established in 2017 to engineer resilient hydropower, dam safety, and water management systems across Nepal.",
      description:
        "From high-gradient Himalayan river valleys to municipal water networks, our multidisciplinary engineers support public authorities and private developers from feasibility and hydrological modeling through detailed design and construction supervision.",
      cta_label: "About HEMS Pvt. Ltd.",
      image: "/images/about_engineering_team.avif",
    },
    metrics: {
      stat_1: "840+ MW — Hydropower capacity engineered",
      stat_2: "42 — Completed river-basin projects",
      stat_3: "ISO 9001 — Certified engineering quality",
      stat_4: "2017 — Established in Kathmandu, Nepal",
    },
    cta_band: {
      heading: "Planning a Hydropower or Water Infrastructure Project?",
      copy: "Connect with our Kathmandu engineering team to discuss feasibility studies, hydraulic modeling, or construction supervision.",
    },
  },
  about: {
    hero: {
      headline:
        "Engineering Reliable Water & Hydropower Infrastructure Across Nepal Since 2017",
      subheadline:
        "Hydro Engineering and Management Service Pvt. Ltd. brings together civil, hydraulic, geotechnical, and hydrological specialists based in Mid-Baneshwor, Kathmandu.",
      image: "/images/about_engineering_team.avif",
    },
    mission_vision: {
      mission:
        "To deliver technically rigorous, site-specific hydro engineering and water management solutions that safeguard communities and endure extreme Himalayan hydrology.",
      vision:
        "To set the standard for independent hydropower, dam safety, and watershed engineering consultancy across Nepal and South Asia’s river basins.",
    },
    core_values: {
      val_1: "Engineering Precision — Site-verified hydraulic & structural design",
      val_2: "Independent Accountability — Vendor-neutral technical advisory",
      val_3: "Basin Stewardship — Sustainable sediment & flow balance",
      val_4: "Field-Tested Craft — Principal-led execution across Nepal",
    },
  },
  contact: {
    office_details: {
      address: "Mid-Baneshwor, Kathmandu, Nepal",
      phone: "+977-1-5550142",
      email: "info@hems-nepal.com",
      hours: "Sun–Fri, 09:30–17:30 NPT",
    },
    map_directions: {
      coords: "27.6946° N, 85.3357° E",
      landmark: "Located along the Mid-Baneshwor corridor, Kathmandu, Nepal",
    },
  },
};

export function PagesEditor() {
  const { showToast } = useToast();
  const [activePage, setActivePage] = useState<PageKey>("home");
  const [sections, setSections] = useState(DEFAULT_SECTIONS);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleImageUpload(
    page: PageKey,
    sectionKey: string,
    field: string,
    file: File
  ) {
    if (!file.type.startsWith("image/")) {
      setBanner({
        type: "error",
        text: "Please select a valid image file (JPG, PNG, WebP, or GIF).",
      });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setBanner({
        type: "error",
        text: "Image must be 10 MB or smaller.",
      });
      return;
    }

    const uploadKey = `${page}.${sectionKey}.${field}`;
    setUploadingKey(uploadKey);
    setBanner(null);
    try {
      const uploaded = await uploadPageImage(file);
      updateField(page, sectionKey, field, uploaded.url);
      showToast(`Image "${file.name}" uploaded. Click Save to apply.`, "success");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to upload image.";
      setBanner({ type: "error", text: msg });
      showToast(msg, "error");
    } finally {
      setUploadingKey(null);
    }
  }

  useEffect(() => {
    let active = true;
    fetchPageSections()
      .then((records) => {
        if (!active || records.length === 0) return;
        setSections((prev) => {
          const next: typeof prev = {
            home: { ...prev.home },
            about: { ...prev.about },
            contact: { ...prev.contact },
          };
          for (const rec of records) {
            if (rec.page === "home" || rec.page === "about" || rec.page === "contact") {
              next[rec.page] = {
                ...next[rec.page],
                [rec.section_key]: {
                  ...(next[rec.page][rec.section_key] ?? {}),
                  ...rec.content,
                },
              };
            }
          }
          return next;
        });
      })
      .catch(() => {
        // Keep defaults if backend has no saved sections or fails temporarily
      });

    return () => {
      active = false;
    };
  }, []);

  function updateField(
    page: PageKey,
    sectionKey: string,
    field: string,
    value: string
  ) {
    setSections((prev) => ({
      ...prev,
      [page]: {
        ...prev[page],
        [sectionKey]: {
          ...prev[page][sectionKey],
          [field]: value,
        },
      },
    }));
  }

  async function handleSaveSection(
    page: PageKey,
    sectionKey: string,
    label: string
  ) {
    setSavingKey(`${page}.${sectionKey}`);
    setBanner(null);
    try {
      await savePageSection(page, sectionKey, sections[page][sectionKey]);
      showToast(`"${label}" changes saved.`, "success");
    } catch (err) {
      const msg = err instanceof Error ? err.message : `Failed to save "${label}".`;
      setBanner({ type: "error", text: msg });
      showToast(msg, "error");
    } finally {
      setSavingKey(null);
    }
  }

  async function handleSaveAll() {
    setSavingKey("all");
    setBanner(null);
    try {
      const entries = Object.entries(sections[activePage]);
      await Promise.all(
        entries.map(([key, content]) => savePageSection(activePage, key, content))
      );
      showToast(`All ${activePage} page sections saved.`, "success");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save all sections.";
      setBanner({ type: "error", text: msg });
      showToast(msg, "error");
    } finally {
      setSavingKey(null);
    }
  }

  const activeTab = PAGE_TABS.find((t) => t.key === activePage) ?? PAGE_TABS[0];
  const inputCls =
    "w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none";

  return (
    <>
      {/* Page Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-outline-variant">
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-primary uppercase tracking-wider">
            Pages
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
            Edit Page Content
          </h1>
          <p className="font-body text-body-md text-muted-text">
            Update headlines, copy, and section imagery section by section for
            Home, About, and Contact.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={`${WEBSITE_HOME_URL}${activeTab.previewPath}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm border border-outline bg-background text-navy font-label text-label-sm hover:border-primary transition-colors"
          >
            <ExternalLinkIcon className="w-4 h-4" />
            <span>Preview Public Page</span>
          </a>
          <button
            type="button"
            disabled={savingKey === "all"}
            onClick={handleSaveAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
          >
            <span>{savingKey === "all" ? "Saving..." : "Save All Sections"}</span>
          </button>
        </div>
      </section>

      {/* Error Feedback Banner */}
      {banner && banner.type === "error" && (
        <div
          role="alert"
          className="rounded-sm px-4 py-3 flex items-center justify-between gap-4 bg-error-container text-on-error-container"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircleIcon className="w-[18px] h-[18px] shrink-0" />
            <span className="font-body text-body-sm">{banner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="font-label text-label-sm hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Page Selector Tabs */}
      <div
        className="border-b border-outline-variant flex items-center gap-6"
        role="tablist"
        aria-label="Select page to edit"
      >
        {PAGE_TABS.map((tab) => {
          const isActive = tab.key === activePage;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setActivePage(tab.key);
                setBanner(null);
              }}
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

      {/* HOME PAGE SECTIONS */}
      {activePage === "home" && (
        <div className="flex flex-col divide-y divide-outline-variant">
          <section className="py-8 first:pt-2 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-label text-label-sm text-muted-text uppercase">
                  Section 01
                </span>
                <span className="px-2 py-0.5 rounded-sm bg-soft-background border border-outline-variant font-label text-label-sm text-navy">
                  Published
                </span>
              </div>
              <h2 className="font-headline text-headline-sm text-navy">
                Hero Banner
              </h2>
              <p className="font-body text-body-sm text-muted-text">
                Main opening headline, value proposition, CTA button, and
                full-width hydropower site photograph.
              </p>
            </div>
            <div className="lg:col-span-8 flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-sm text-navy">
                  Hero Headline
                </label>
                <input
                  type="text"
                  value={sections.home.hero.headline}
                  onChange={(e) => updateField("home", "hero", "headline", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-sm text-navy">
                  Subheadline
                </label>
                <textarea
                  rows={3}
                  value={sections.home.hero.subheadline}
                  onChange={(e) => updateField("home", "hero", "subheadline", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-sm text-navy">
                    Primary CTA Label
                  </label>
                  <input
                    type="text"
                    value={sections.home.hero.cta_label}
                    onChange={(e) => updateField("home", "hero", "cta_label", e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-sm text-navy">
                    Hero Image
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    {sections.home.hero.image && (
                      <img
                        src={resolveImagePreview(sections.home.hero.image)}
                        alt="Hero preview"
                        className="w-16 h-12 object-cover rounded-sm border border-outline-variant shrink-0"
                      />
                    )}
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-outline bg-background font-label text-label-sm text-navy hover:border-primary transition-colors cursor-pointer shrink-0">
                      <UploadIcon className="w-4 h-4" />
                      <span>
                        {uploadingKey === "home.hero.image"
                          ? "Uploading..."
                          : "Upload from Computer"}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        disabled={uploadingKey === "home.hero.image"}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            void handleImageUpload("home", "hero", "image", file);
                          }
                          e.target.value = "";
                        }}
                        className="sr-only"
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    aria-label="Hero image path or URL"
                    value={sections.home.hero.image}
                    onChange={(e) => updateField("home", "hero", "image", e.target.value)}
                    placeholder="/images/hero_hydro_dam.avif"
                    className="w-full px-3 py-1.5 rounded-sm border border-outline bg-soft-background font-body text-body-sm text-navy"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={savingKey === "home.hero"}
                  onClick={() => handleSaveSection("home", "hero", "Hero Banner")}
                  className="px-4 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {savingKey === "home.hero" ? "Saving..." : "Save Hero Banner"}
                </button>
              </div>
            </div>
          </section>

          <section className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-label text-label-sm text-muted-text uppercase">
                  Section 02
                </span>
                <span className="px-2 py-0.5 rounded-sm bg-accent font-label text-label-sm text-on-accent">
                  Draft Edits
                </span>
              </div>
              <h2 className="font-headline text-headline-sm text-navy">
                Key Figures Band
              </h2>
              <p className="font-body text-body-sm text-muted-text">
                Four headline figures displayed below the hero across the
                12-column grid.
              </p>
            </div>
            <div className="lg:col-span-8 flex flex-col gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((num) => (
                  <div key={num} className="flex flex-col gap-1.5">
                    <label className="font-label text-label-sm text-navy">
                      Metric {num} Value &amp; Label
                    </label>
                    <input
                      type="text"
                      value={sections.home.metrics[`stat_${num}`]}
                      onChange={(e) =>
                        updateField("home", "metrics", `stat_${num}`, e.target.value)
                      }
                      className={inputCls}
                    />
                  </div>
                ))}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={savingKey === "home.metrics"}
                  onClick={() =>
                    handleSaveSection("home", "metrics", "Key Figures Band")
                  }
                  className="px-4 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {savingKey === "home.metrics" ? "Saving..." : "Save Key Figures"}
                </button>
              </div>
            </div>
          </section>

          <section className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-label text-label-sm text-muted-text uppercase">
                  Section 03
                </span>
                <span className="px-2 py-0.5 rounded-sm bg-soft-background border border-outline-variant font-label text-label-sm text-navy">
                  Published
                </span>
              </div>
              <h2 className="font-headline text-headline-sm text-navy">
                Consultation CTA Band
              </h2>
              <p className="font-body text-body-sm text-muted-text">
                Closing navy banner above the footer inviting tender and RFP
                enquiries.
              </p>
            </div>
            <div className="lg:col-span-8 flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-sm text-navy">
                  Band Heading
                </label>
                <input
                  type="text"
                  value={sections.home.cta_band.heading}
                  onChange={(e) =>
                    updateField("home", "cta_band", "heading", e.target.value)
                  }
                  className={inputCls}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-sm text-navy">
                  Supporting Copy
                </label>
                <input
                  type="text"
                  value={sections.home.cta_band.copy}
                  onChange={(e) =>
                    updateField("home", "cta_band", "copy", e.target.value)
                  }
                  className={inputCls}
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={savingKey === "home.cta_band"}
                  onClick={() =>
                    handleSaveSection("home", "cta_band", "Consultation CTA Band")
                  }
                  className="px-4 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {savingKey === "home.cta_band" ? "Saving..." : "Save CTA Band"}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ABOUT PAGE SECTIONS */}
      {activePage === "about" && (
        <div className="flex flex-col divide-y divide-outline-variant">
          <section className="py-8 first:pt-2 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-label text-label-sm text-muted-text uppercase">
                  Hero Banner
                </span>
                <span className="px-2 py-0.5 rounded-sm bg-soft-background border border-outline-variant font-label text-label-sm text-navy">
                  Published
                </span>
              </div>
              <h2 className="font-headline text-headline-sm text-navy">
                About Page Hero
              </h2>
              <p className="font-body text-body-sm text-muted-text">
                Main opening banner, headline, description, and background
                photograph on the About Us page.
              </p>
            </div>
            <div className="lg:col-span-8 flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-sm text-navy">
                  About Hero Headline
                </label>
                <input
                  type="text"
                  value={sections.about.hero.headline}
                  onChange={(e) =>
                    updateField("about", "hero", "headline", e.target.value)
                  }
                  className={inputCls}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-sm text-navy">
                  About Hero Subheadline
                </label>
                <textarea
                  rows={3}
                  value={sections.about.hero.subheadline}
                  onChange={(e) =>
                    updateField("about", "hero", "subheadline", e.target.value)
                  }
                  className={inputCls}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-sm text-navy">
                  About Hero Image
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  {sections.about.hero.image && (
                    <img
                      src={resolveImagePreview(sections.about.hero.image)}
                      alt="About hero preview"
                      className="w-16 h-12 object-cover rounded-sm border border-outline-variant shrink-0"
                    />
                  )}
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-outline bg-background font-label text-label-sm text-navy hover:border-primary transition-colors cursor-pointer shrink-0">
                    <UploadIcon className="w-4 h-4" />
                    <span>
                      {uploadingKey === "about.hero.image"
                        ? "Uploading..."
                        : "Upload from Computer"}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                      disabled={uploadingKey === "about.hero.image"}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          void handleImageUpload("about", "hero", "image", file);
                        }
                        e.target.value = "";
                      }}
                      className="sr-only"
                    />
                  </label>
                </div>
                <input
                  type="text"
                  aria-label="About hero image path or URL"
                  value={sections.about.hero.image ?? ""}
                  onChange={(e) =>
                    updateField("about", "hero", "image", e.target.value)
                  }
                  placeholder="/images/about_engineering_team.avif"
                  className="w-full px-3 py-1.5 rounded-sm border border-outline bg-soft-background font-body text-body-sm text-navy"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={savingKey === "about.hero"}
                  onClick={() =>
                    handleSaveSection("about", "hero", "About Page Hero")
                  }
                  className="px-4 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {savingKey === "about.hero" ? "Saving..." : "Save About Hero"}
                </button>
              </div>
            </div>
          </section>

          <section className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-label text-label-sm text-muted-text uppercase">
                  Section 01
                </span>
                <span className="px-2 py-0.5 rounded-sm bg-soft-background border border-outline-variant font-label text-label-sm text-navy">
                  Published
                </span>
              </div>
              <h2 className="font-headline text-headline-sm text-navy">
                Mission &amp; Vision
              </h2>
              <p className="font-body text-body-sm text-muted-text">
                Core purpose statements displayed in the two-column feature
                block on the About page.
              </p>
            </div>
            <div className="lg:col-span-8 flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-sm text-navy">
                  Mission Statement
                </label>
                <textarea
                  rows={3}
                  value={sections.about.mission_vision.mission}
                  onChange={(e) =>
                    updateField("about", "mission_vision", "mission", e.target.value)
                  }
                  className={inputCls}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-sm text-navy">
                  Vision Statement
                </label>
                <textarea
                  rows={3}
                  value={sections.about.mission_vision.vision}
                  onChange={(e) =>
                    updateField("about", "mission_vision", "vision", e.target.value)
                  }
                  className={inputCls}
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={savingKey === "about.mission_vision"}
                  onClick={() =>
                    handleSaveSection("about", "mission_vision", "Mission & Vision")
                  }
                  className="px-4 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {savingKey === "about.mission_vision"
                    ? "Saving..."
                    : "Save Mission & Vision"}
                </button>
              </div>
            </div>
          </section>

          <section className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-label text-label-sm text-muted-text uppercase">
                  Section 02
                </span>
                <span className="px-2 py-0.5 rounded-sm bg-soft-background border border-outline-variant font-label text-label-sm text-navy">
                  Published
                </span>
              </div>
              <h2 className="font-headline text-headline-sm text-navy">
                Core Values
              </h2>
              <p className="font-body text-body-sm text-muted-text">
                Four guiding engineering principles shown below Mission &amp;
                Vision.
              </p>
            </div>
            <div className="lg:col-span-8 flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((num) => (
                  <div key={num} className="flex flex-col gap-1.5">
                    <label className="font-label text-label-sm text-navy">
                      Value {num}
                    </label>
                    <input
                      type="text"
                      value={sections.about.core_values[`val_${num}`]}
                      onChange={(e) =>
                        updateField("about", "core_values", `val_${num}`, e.target.value)
                      }
                      className={inputCls}
                    />
                  </div>
                ))}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={savingKey === "about.core_values"}
                  onClick={() =>
                    handleSaveSection("about", "core_values", "Core Values")
                  }
                  className="px-4 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {savingKey === "about.core_values"
                    ? "Saving..."
                    : "Save Core Values"}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* CONTACT PAGE SECTIONS */}
      {activePage === "contact" && (
        <div className="flex flex-col divide-y divide-outline-variant">
          <section className="py-8 first:pt-2 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-label text-label-sm text-muted-text uppercase">
                  Section 01
                </span>
                <span className="px-2 py-0.5 rounded-sm bg-soft-background border border-outline-variant font-label text-label-sm text-navy">
                  Published
                </span>
              </div>
              <h2 className="font-headline text-headline-sm text-navy">
                Office Details &amp; Hours
              </h2>
              <p className="font-body text-body-sm text-muted-text">
                Left-column contact information shown beside the enquiry form
                and in the global footer.
              </p>
            </div>
            <div className="lg:col-span-8 flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-sm text-navy">
                  Office Address
                </label>
                <input
                  type="text"
                  value={sections.contact.office_details.address}
                  onChange={(e) =>
                    updateField("contact", "office_details", "address", e.target.value)
                  }
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-sm text-navy">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={sections.contact.office_details.phone}
                    onChange={(e) =>
                      updateField("contact", "office_details", "phone", e.target.value)
                    }
                    className={inputCls}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-sm text-navy">
                    Email
                  </label>
                  <input
                    type="email"
                    value={sections.contact.office_details.email}
                    onChange={(e) =>
                      updateField("contact", "office_details", "email", e.target.value)
                    }
                    className={inputCls}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-sm text-navy">
                    Office Hours
                  </label>
                  <input
                    type="text"
                    value={sections.contact.office_details.hours}
                    onChange={(e) =>
                      updateField("contact", "office_details", "hours", e.target.value)
                    }
                    className={inputCls}
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={savingKey === "contact.office_details"}
                  onClick={() =>
                    handleSaveSection("contact", "office_details", "Office Details")
                  }
                  className="px-4 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {savingKey === "contact.office_details"
                    ? "Saving..."
                    : "Save Office Details"}
                </button>
              </div>
            </div>
          </section>

          <section className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-label text-label-sm text-muted-text uppercase">
                  Section 02
                </span>
                <span className="px-2 py-0.5 rounded-sm bg-soft-background border border-outline-variant font-label text-label-sm text-navy">
                  Published
                </span>
              </div>
              <h2 className="font-headline text-headline-sm text-navy">
                Map Pin &amp; Directions
              </h2>
              <p className="font-body text-body-sm text-muted-text">
                Coordinates and landmark note for the wide map band below the
                contact form.
              </p>
            </div>
            <div className="lg:col-span-8 flex flex-col gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-sm text-navy">
                    Latitude / Longitude
                  </label>
                  <input
                    type="text"
                    value={sections.contact.map_directions.coords}
                    onChange={(e) =>
                      updateField("contact", "map_directions", "coords", e.target.value)
                    }
                    className={inputCls}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-sm text-navy">
                    Landmark Note
                  </label>
                  <input
                    type="text"
                    value={sections.contact.map_directions.landmark}
                    onChange={(e) =>
                      updateField("contact", "map_directions", "landmark", e.target.value)
                    }
                    className={inputCls}
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={savingKey === "contact.map_directions"}
                  onClick={() =>
                    handleSaveSection(
                      "contact",
                      "map_directions",
                      "Map Pin & Directions"
                    )
                  }
                  className="px-4 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {savingKey === "contact.map_directions"
                    ? "Saving..."
                    : "Save Map Settings"}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
