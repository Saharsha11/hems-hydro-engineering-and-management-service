"use client";

import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircleIcon,
  CheckCircleIcon,
  SendIcon,
} from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import { API_BASE_URL } from "@/lib/api";

const SERVICE_LABELS: Record<string, string> = {
  hydropower: "Hydropower & Pumped Storage enquiry",
  "dam-safety": "Dam Safety & Rehabilitation enquiry",
  hydrology: "Hydrology & Flood Modeling enquiry",
  "water-supply": "Municipal Water & Irrigation enquiry",
  scada: "SCADA & Telemetry Systems enquiry",
  "esia-licensing": "ESIA & Regulatory Licensing enquiry",
};

interface FieldErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export function EnquiryForm() {
  const searchParams = useSearchParams();
  const serviceParam = searchParams.get("service") ?? "";
  const initialSubject = SERVICE_LABELS[serviceParam] ?? "";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState(initialSubject);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot spam field
  const [errors, setErrors] = useState<FieldErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "error" | "success">("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: FieldErrors = {};
    if (!name.trim()) nextErrors.name = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!subject.trim()) {
      nextErrors.subject = "Please enter a subject for your enquiry.";
    }
    if (!message.trim()) {
      nextErrors.message =
        "Please enter a brief message describing your enquiry.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setApiError(null);
      setStatus("error");
      return;
    }

    setErrors({});
    setApiError(null);
    setSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/public/enquiries/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject: subject.trim(),
          message: message.trim(),
          website,
        }),
      });

      if (!response.ok) {
        let msg = "Unable to submit your enquiry right now. Please try again.";
        try {
          const data = (await response.json()) as { detail?: string };
          if (data.detail) msg = data.detail;
        } catch {
          // keep default
        }
        setApiError(msg);
        setStatus("error");
        return;
      }

      setStatus("success");
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
      setWebsite("");
    } catch {
      setApiError(
        "Could not reach the server. Please check your connection and try again."
      );
      setStatus("error");
    } finally {
      setSubmitting(false);
    }
  }

  const inputBase =
    "w-full rounded-sm border bg-background px-3.5 py-2.5 font-body text-body-md text-navy placeholder:text-muted-text focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-200";

  return (
    <Reveal
      variant="fade-left"
      delay={120}
      duration={750}
      className="lg:col-span-7"
    >
      <div className="bg-soft-background border border-outline-variant border-t-4 border-t-navy rounded-sm p-8 lg:p-10">
        <div className="flex flex-col gap-1 mb-6 text-left">
          <h2 className="font-headline text-headline-md text-navy">
            Send an Enquiry
          </h2>
          <p className="font-body text-body-sm text-muted-text">
            Fields marked with <span className="text-error">*</span> are
            required.
          </p>
        </div>

        {status === "error" && (
          <div
            role="alert"
            className="hems-panel-enter mb-6 rounded-sm bg-error-container border border-error/30 p-4 flex items-start gap-3 text-left"
          >
            <AlertCircleIcon className="w-5 h-5 text-error mt-0.5 shrink-0" />
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-label-md text-on-error-container">
                {apiError ? "Submission failed" : "Please check the highlighted fields"}
              </span>
              <p className="font-body text-body-sm text-on-error-container">
                {apiError ||
                  "Enter a valid email address and complete all required fields before submitting your enquiry."}
              </p>
            </div>
          </div>
        )}

        {status === "success" && (
          <div
            role="status"
            className="hems-panel-enter mb-6 rounded-sm bg-success-container border border-success/30 p-4 flex items-start gap-3 text-left"
          >
            <CheckCircleIcon className="w-5 h-5 text-success mt-0.5 shrink-0" />
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-label-md text-on-success-container">
                Enquiry received
              </span>
              <p className="font-body text-body-sm text-on-success-container">
                Thank you for contacting HEMS. A principal engineer from our
                Mid-Baneshwor, Kathmandu office will respond within one business
                day.
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          {/* Honeypot field for bots */}
          <input
            type="text"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <label className="flex flex-col gap-1.5 text-left">
              <span className="font-label text-label-md text-navy">
                Name <span className="text-error">*</span>
              </span>
              <input
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={errors.name ? true : undefined}
                placeholder="e.g. Ramesh Adhikari"
                className={`${inputBase} ${errors.name ? "border-error" : "border-outline"}`}
              />
              {errors.name && (
                <span className="font-body text-body-sm text-error">
                  {errors.name}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1.5 text-left">
              <span className="font-label text-label-md text-navy">
                Email <span className="text-error">*</span>
              </span>
              <input
                name="email"
                type="email"
                required
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={errors.email ? true : undefined}
                placeholder="e.g. ramesh@hydropower.com.np"
                className={`${inputBase} ${errors.email ? "border-error" : "border-outline"}`}
              />
              {errors.email && (
                <span className="font-body text-body-sm text-error">
                  {errors.email}
                </span>
              )}
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <label className="flex flex-col gap-1.5 text-left">
              <span className="font-label text-label-md text-navy">Phone</span>
              <input
                name="phone"
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+977-98XXXXXXXX"
                className={`${inputBase} border-outline`}
              />
            </label>

            <label className="flex flex-col gap-1.5 text-left">
              <span className="font-label text-label-md text-navy">
                Subject <span className="text-error">*</span>
              </span>
              <input
                name="subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                aria-invalid={errors.subject ? true : undefined}
                placeholder="e.g. Hydropower feasibility study"
                className={`${inputBase} ${errors.subject ? "border-error" : "border-outline"}`}
              />
              {errors.subject && (
                <span className="font-body text-body-sm text-error">
                  {errors.subject}
                </span>
              )}
            </label>
          </div>

          <label className="flex flex-col gap-1.5 text-left">
            <span className="font-label text-label-md text-navy">
              Message <span className="text-error">*</span>
            </span>
            <textarea
              name="message"
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              aria-invalid={errors.message ? true : undefined}
              placeholder="Share project location, scope, or timeline..."
              className={`${inputBase} ${errors.message ? "border-error" : "border-outline"}`}
            />
            {errors.message && (
              <span className="font-body text-body-sm text-error">
                {errors.message}
              </span>
            )}
          </label>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <span className="font-body text-body-sm text-muted-text">
              All enquiries are reviewed by our engineering desk.
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="group inline-flex items-center justify-center gap-2 px-6 py-3 rounded-sm bg-accent text-on-accent font-label text-label-lg hover:brightness-95 disabled:opacity-60 transition-all duration-300 ease-out cursor-pointer"
            >
              <span>{submitting ? "Sending..." : "Send Enquiry"}</span>
              <SendIcon className="w-[18px] h-[18px] transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </form>
      </div>
    </Reveal>
  );
}
