"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircleIcon,
  UploadIcon,
  WarningIcon,
} from "@/components/Icons";
import { useToast } from "@/components/ui/ToastProvider";
import {
  API_BASE_URL,
  changePassword,
  fetchSettings,
  saveSettings,
  uploadBrandLogo,
  type AdminUser,
} from "@/lib/api";

const DEFAULTS = {
  company_legal_name: "Hydro Engineering and Management Service Pvt. Ltd.",
  company_short_name: "HEMS",
  company_address: "Mid-Baneshwor, Kathmandu, Nepal",
  company_phone: "+977-1-5550142",
  company_email: "info@hems-nepal.com",
  company_office_hours: "Sun–Fri, 09:30–17:30 NPT",
  company_footer_summary:
    "Independent hydro engineering and water infrastructure consultancy established in 2017 in Nepal.",
  company_copyright:
    "© 2026 Hydro Engineering and Management Service Pvt. Ltd. (HEMS). Established 2017.",
  company_logo: "",
  social_linkedin: "https://linkedin.com/company/hems-nepal",
  social_facebook: "https://facebook.com/hemsnepal",
};

function resolveLogoUrl(value: string): string {
  if (!value) return "/hems_logo.svg";
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  if (value.startsWith("/media/")) return `${API_BASE_URL}${value}`;
  return value;
}

interface SettingsManagerProps {
  currentUser: AdminUser;
}

export function SettingsManager({ currentUser }: SettingsManagerProps) {
  const { showToast } = useToast();
  const isAdmin = currentUser.is_superuser || currentUser.role === "admin";
  const [loading, setLoading] = useState(isAdmin);

  const [legalName, setLegalName] = useState(DEFAULTS.company_legal_name);
  const [shortName, setShortName] = useState(DEFAULTS.company_short_name);
  const [address, setAddress] = useState(DEFAULTS.company_address);
  const [phone, setPhone] = useState(DEFAULTS.company_phone);
  const [email, setEmail] = useState(DEFAULTS.company_email);
  const [officeHours, setOfficeHours] = useState(DEFAULTS.company_office_hours);
  const [footerSummary, setFooterSummary] = useState(
    DEFAULTS.company_footer_summary
  );
  const [copyright, setCopyright] = useState(DEFAULTS.company_copyright);
  const [companyLogo, setCompanyLogo] = useState(DEFAULTS.company_logo);

  const [savingCompany, setSavingCompany] = useState(false);
  const [companySaved, setCompanySaved] = useState<string | null>(null);
  const [companyError, setCompanyError] = useState<string | null>(null);

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoSaved, setLogoSaved] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);

  const [linkedin, setLinkedin] = useState(DEFAULTS.social_linkedin);
  const [facebook, setFacebook] = useState(DEFAULTS.social_facebook);
  const [savingSocial, setSavingSocial] = useState(false);
  const [socialSaved, setSocialSaved] = useState<string | null>(null);
  const [socialError, setSocialError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [pwSaved, setPwSaved] = useState<string | null>(null);
  const [pwError, setPwError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    fetchSettings()
      .then((data) => {
        if (!active) return;
        if (data.company_legal_name) setLegalName(data.company_legal_name);
        if (data.company_short_name) setShortName(data.company_short_name);
        if (data.company_address) setAddress(data.company_address);
        if (data.company_phone) setPhone(data.company_phone);
        if (data.company_email) setEmail(data.company_email);
        if (data.company_office_hours) setOfficeHours(data.company_office_hours);
        if (data.company_footer_summary) {
          setFooterSummary(data.company_footer_summary);
        }
        if (data.company_copyright) setCopyright(data.company_copyright);
        if (data.company_logo) setCompanyLogo(data.company_logo);
        if (data.social_linkedin) setLinkedin(data.social_linkedin);
        if (data.social_facebook) setFacebook(data.social_facebook);
      })
      .catch((err) => {
        if (!active) return;
        setCompanyError(
          err instanceof Error ? err.message : "Failed to load settings."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAdmin]);

  async function handleSaveCompany(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingCompany(true);
    setCompanySaved(null);
    setCompanyError(null);
    try {
      await saveSettings({
        company_legal_name: legalName.trim(),
        company_short_name: shortName.trim(),
        company_address: address.trim(),
        company_phone: phone.trim(),
        company_email: email.trim(),
        company_office_hours: officeHours.trim(),
        company_footer_summary: footerSummary.trim(),
        company_copyright: copyright.trim(),
      });
      setCompanySaved(null);
      showToast("Company details updated and synced.", "success");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save company details.";
      setCompanyError(msg);
      showToast(msg, "error");
    } finally {
      setSavingCompany(false);
    }
  }

  async function handleLogoUpload(file: File) {
    setLogoSaved(null);
    setLogoError(null);

    if (file.name.toLowerCase().endsWith(".svg") || file.type.includes("svg")) {
      setLogoError("SVG uploads are not permitted. Use PNG, JPG, or WebP.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setLogoError("Logo image must be 2 MB or smaller.");
      return;
    }

    setUploadingLogo(true);
    try {
      const result = await uploadBrandLogo(file);
      setCompanyLogo(result.url);
      setLogoSaved(null);
      showToast("Brand logo updated across the website.", "success");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to upload logo.";
      setLogoError(msg);
      showToast(msg, "error");
    } finally {
      setUploadingLogo(false);
    }
  }

  async function handleSaveSocial(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingSocial(true);
    setSocialSaved(null);
    setSocialError(null);
    try {
      await saveSettings({
        social_linkedin: linkedin.trim(),
        social_facebook: facebook.trim(),
      });
      setSocialSaved(null);
      showToast("Social links saved and synced.", "success");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save social links.";
      setSocialError(msg);
      showToast(msg, "error");
    } finally {
      setSavingSocial(false);
    }
  }

  async function handleChangePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPwSaved(null);
    setPwError(null);

    if (!currentPassword || newPassword.length < 8 || newPassword !== confirmPassword) {
      setPwError(
        "Enter your current password, a new password of at least 8 characters, and matching confirmation."
      );
      return;
    }

    setSavingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwSaved(null);
      showToast("Password updated successfully.", "success");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to update password.";
      setPwError(msg);
      showToast(msg, "error");
    } finally {
      setSavingPassword(false);
    }
  }

  const inputCls =
    "w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none disabled:opacity-60";

  return (
    <div className="flex flex-col divide-y divide-outline-variant">
      {/* Header */}
      <section className="pb-8 flex flex-col gap-1.5">
        <span className="font-label text-label-sm text-primary uppercase tracking-wider">
          Settings
        </span>
        <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
          Organization &amp; Security
        </h1>
        <p className="font-body text-body-md text-muted-text">
          Manage HEMS corporate details, brand logo, social links, and your
          account password.
        </p>
      </section>

      {!isAdmin && (
        <section className="py-8">
          <div className="border border-outline-variant rounded-sm bg-soft-background p-6 flex items-center gap-3">
            <WarningIcon className="w-5 h-5 text-navy shrink-0" />
            <p className="font-body text-body-md text-body-text">
              Organization settings and brand logo can only be modified by
              Administrator accounts. You can still update your own account
              password below.
            </p>
          </div>
        </section>
      )}

      {isAdmin && (
        <>
          {/* 1. Company Details */}
          <section className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 flex flex-col gap-2">
              <h2 className="font-headline text-headline-sm text-navy">
                Company Details
              </h2>
              <p className="font-body text-body-sm text-muted-text">
                Displayed in the public website top bar, footer, and Contact
                page.
              </p>
            </div>

            <form
              onSubmit={handleSaveCompany}
              className="lg:col-span-8 flex flex-col gap-4"
            >
              {companyError && (
                <div
                  role="alert"
                  className="bg-error-container text-on-error-container rounded-sm px-4 py-3 flex items-center gap-2.5"
                >
                  <AlertCircleIcon className="w-[18px] h-[18px] shrink-0" />
                  <span className="font-body text-body-sm">{companyError}</span>
                </div>
              )}
              {companySaved && null}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="co-legal"
                    className="font-label text-label-sm text-navy"
                  >
                    Legal Name
                  </label>
                  <input
                    id="co-legal"
                    type="text"
                    disabled={loading}
                    value={legalName}
                    onChange={(e) => setLegalName(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="co-short"
                    className="font-label text-label-sm text-navy"
                  >
                    Brand Short Name
                  </label>
                  <input
                    id="co-short"
                    type="text"
                    disabled={loading}
                    value={shortName}
                    onChange={(e) => setShortName(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="co-addr"
                    className="font-label text-label-sm text-navy"
                  >
                    Address
                  </label>
                  <input
                    id="co-addr"
                    type="text"
                    disabled={loading}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="co-phone"
                    className="font-label text-label-sm text-navy"
                  >
                    Phone
                  </label>
                  <input
                    id="co-phone"
                    type="text"
                    disabled={loading}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="co-email"
                    className="font-label text-label-sm text-navy"
                  >
                    Email
                  </label>
                  <input
                    id="co-email"
                    type="email"
                    disabled={loading}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="co-hours"
                    className="font-label text-label-sm text-navy"
                  >
                    Office Hours
                  </label>
                  <input
                    id="co-hours"
                    type="text"
                    disabled={loading}
                    value={officeHours}
                    onChange={(e) => setOfficeHours(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="co-copyright"
                    className="font-label text-label-sm text-navy"
                  >
                    Footer Copyright
                  </label>
                  <input
                    id="co-copyright"
                    type="text"
                    disabled={loading}
                    value={copyright}
                    onChange={(e) => setCopyright(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="co-summary"
                  className="font-label text-label-sm text-navy"
                >
                  Footer Summary
                </label>
                <textarea
                  id="co-summary"
                  rows={2}
                  disabled={loading}
                  value={footerSummary}
                  onChange={(e) => setFooterSummary(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingCompany || loading}
                  className="px-5 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {savingCompany ? "Saving..." : "Save Company Details"}
                </button>
              </div>
            </form>
          </section>

          {/* 2. Brand Logo */}
          <section className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 flex flex-col gap-2">
              <h2 className="font-headline text-headline-sm text-navy">
                Brand Logo
              </h2>
              <p className="font-body text-body-sm text-muted-text">
                PNG, JPG, or WebP raster image (max 2 MB). SVG uploads are
                disabled for security.
              </p>
            </div>

            <div className="lg:col-span-8 flex flex-col gap-3">
              {logoError && (
                <div
                  role="alert"
                  className="bg-error-container text-on-error-container rounded-sm px-4 py-3 flex items-center gap-2.5"
                >
                  <AlertCircleIcon className="w-[18px] h-[18px] shrink-0" />
                  <span className="font-body text-body-sm">{logoError}</span>
                </div>
              )}
              {logoSaved && null}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-14 rounded-sm border border-outline-variant bg-background flex items-center justify-center p-1 shrink-0">
                    <img
                      src={resolveLogoUrl(companyLogo)}
                      alt="HEMS brand logo"
                      width={54}
                      height={45}
                      className="h-11 w-auto object-contain"
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-label text-label-md text-navy">
                      {companyLogo ? companyLogo.split("/").pop() : "hems_logo.svg (default)"}
                    </span>
                    <span className="font-body text-body-sm text-muted-text">
                      Active on public website navbar
                    </span>
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-sm border border-outline bg-background font-label text-label-sm text-navy hover:border-primary cursor-pointer self-start sm:self-center">
                  <UploadIcon className="w-4 h-4" />
                  <span>{uploadingLogo ? "Uploading..." : "Upload New Logo"}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    disabled={uploadingLogo}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleLogoUpload(file);
                      e.target.value = "";
                    }}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
          </section>

          {/* 3. Social Links */}
          <section className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 flex flex-col gap-2">
              <h2 className="font-headline text-headline-sm text-navy">
                Social Links
              </h2>
              <p className="font-body text-body-sm text-muted-text">
                Official corporate profiles linked from the website top bar.
              </p>
            </div>

            <form
              onSubmit={handleSaveSocial}
              className="lg:col-span-8 flex flex-col gap-4"
            >
              {socialError && (
                <div
                  role="alert"
                  className="bg-error-container text-on-error-container rounded-sm px-4 py-3 flex items-center gap-2.5"
                >
                  <AlertCircleIcon className="w-[18px] h-[18px] shrink-0" />
                  <span className="font-body text-body-sm">{socialError}</span>
                </div>
              )}
              {socialSaved && null}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="soc-li"
                    className="font-label text-label-sm text-navy"
                  >
                    LinkedIn URL
                  </label>
                  <input
                    id="soc-li"
                    type="url"
                    disabled={loading}
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="soc-fb"
                    className="font-label text-label-sm text-navy"
                  >
                    Facebook URL
                  </label>
                  <input
                    id="soc-fb"
                    type="url"
                    disabled={loading}
                    value={facebook}
                    onChange={(e) => setFacebook(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingSocial || loading}
                  className="px-5 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {savingSocial ? "Saving..." : "Save Social Links"}
                </button>
              </div>
            </form>
          </section>
        </>
      )}

      {/* 4. Account Password */}
      <section className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 flex flex-col gap-2">
          <h2 className="font-headline text-headline-sm text-navy">
            Account Password
          </h2>
          <p className="font-body text-body-sm text-muted-text">
            Update your sign-in password. Must be at least 8 characters.
          </p>
        </div>

        <form
          onSubmit={handleChangePassword}
          className="lg:col-span-8 flex flex-col gap-4"
          noValidate
        >
          {pwError && (
            <div
              role="alert"
              className="bg-error-container text-on-error-container rounded-sm px-4 py-3 flex items-center gap-2.5"
            >
              <AlertCircleIcon className="w-[18px] h-[18px] shrink-0" />
              <span className="font-body text-body-sm">{pwError}</span>
            </div>
          )}

          {pwSaved && null}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="pw-curr"
                className="font-label text-label-sm text-navy"
              >
                Current Password
              </label>
              <input
                id="pw-curr"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className={inputCls}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="pw-new"
                className="font-label text-label-sm text-navy"
              >
                New Password
              </label>
              <input
                id="pw-new"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min. 8 characters"
                className={inputCls}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="pw-conf"
                className="font-label text-label-sm text-navy"
              >
                Confirm Password
              </label>
              <input
                id="pw-conf"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                className={inputCls}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingPassword}
              className="px-5 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
            >
              {savingPassword ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
