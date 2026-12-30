"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PlusIcon, UploadIcon } from "@/components/Icons";
import {
  fetchAdminOverview,
  type AdminOverviewData,
  type AdminUser,
} from "@/lib/api";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatDate(iso: string | null) {
  if (!iso) return "Open";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatShortDate(iso: string | null) {
  if (!iso) return "No deadline";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `Closes ${date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  })}`;
}

function formatTodayLine() {
  return new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

interface OverviewContentProps {
  user: AdminUser;
}

export function OverviewContent({ user }: OverviewContentProps) {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchAdminOverview()
      .then((overview) => {
        if (active) setData(overview);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load dashboard overview."
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const firstName = (user.name || user.email.split("@")[0]).split(/\s+/)[0];

  return (
    <>
      {/* 1. Greeting & Quick Actions */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-outline-variant">
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-primary uppercase tracking-wider">
            Overview
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
            {getGreeting()}, {firstName}
          </h1>
          <p className="font-body text-body-md text-muted-text">
            {formatTodayLine()} · HEMS Corporate Website (Mid-Baneshwor, Kathmandu, Nepal)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover transition-colors"
          >
            <PlusIcon className="w-[18px] h-[18px]" />
            <span>New Project</span>
          </Link>
          <Link
            href="/dashboard#vacancies"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm border border-outline bg-background text-navy font-label text-label-sm hover:border-primary transition-colors"
          >
            <PlusIcon className="w-[18px] h-[18px]" />
            <span>Post Vacancy</span>
          </Link>
          <Link
            href="/dashboard#gallery"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm border border-outline bg-background text-navy font-label text-label-sm hover:border-primary transition-colors"
          >
            <UploadIcon className="w-[18px] h-[18px]" />
            <span>Upload Album</span>
          </Link>
          <Link
            href="/pages"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm border border-outline bg-background text-navy font-label text-label-sm hover:border-primary transition-colors"
          >
            <span>Edit Pages</span>
          </Link>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="bg-error-container text-on-error-container rounded-sm px-4 py-3 font-body text-body-sm"
        >
          {error}
        </div>
      )}

      {/* 2. Recent Enquiries Table */}
      <section
        id="enquiries"
        className="flex flex-col gap-4 pb-8 border-b border-outline-variant"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-headline text-headline-sm text-navy">
            Recent Enquiries
          </h2>
          <Link
            href="/dashboard#enquiries"
            className="font-label text-label-sm text-primary hover:text-primary-hover"
          >
            View all enquiries
          </Link>
        </div>

        <div className="overflow-x-auto border border-outline-variant rounded-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-soft-background border-b border-outline-variant">
              <tr>
                <th className="py-3 px-4 font-label text-label-sm text-navy">
                  Sender
                </th>
                <th className="py-3 px-4 font-label text-label-sm text-navy">
                  Subject
                </th>
                <th className="py-3 px-4 font-label text-label-sm text-navy">
                  Received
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
              {!data ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-6 px-4 font-body text-body-sm text-muted-text"
                  >
                    Loading enquiries...
                  </td>
                </tr>
              ) : data.recent_enquiries.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-6 px-4 font-body text-body-sm text-muted-text"
                  >
                    No enquiries yet.
                  </td>
                </tr>
              ) : (
                data.recent_enquiries.map((enquiry) => (
                  <tr key={enquiry.id}>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col">
                        <span className="font-label text-label-md text-navy">
                          {enquiry.name}
                        </span>
                        <span className="font-body text-body-sm text-muted-text">
                          {enquiry.email}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-body text-body-md text-body-text">
                      {enquiry.subject}
                    </td>
                    <td className="py-3.5 px-4 font-body text-body-sm text-muted-text tabular-nums">
                      {formatDate(enquiry.created_at)}
                    </td>
                    <td className="py-3.5 px-4">
                      {enquiry.is_read ? (
                        <span className="inline-flex px-2.5 py-0.5 rounded-sm bg-soft-background border border-outline-variant text-muted-text font-label text-label-sm">
                          Read
                        </span>
                      ) : (
                        <span className="inline-flex px-2.5 py-0.5 rounded-sm bg-accent text-on-accent font-label text-label-sm">
                          Needs Reply
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href="/dashboard#enquiries"
                        className="font-label text-label-sm text-primary hover:text-primary-hover"
                      >
                        Open
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Two-Column Split: New Applications + Vacancies Closing Soon */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* New Applications List (7 cols) */}
        <div id="applications" className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-headline text-headline-sm text-navy">
              New Applications
            </h2>
            <Link
              href="/dashboard#applications"
              className="font-label text-label-sm text-primary hover:text-primary-hover"
            >
              View all
            </Link>
          </div>

          <ul className="divide-y divide-outline-variant border-y border-outline-variant">
            {!data ? (
              <li className="py-5 font-body text-body-sm text-muted-text">
                Loading applications...
              </li>
            ) : data.recent_applications.length === 0 ? (
              <li className="py-5 font-body text-body-sm text-muted-text">
                No applications received yet.
              </li>
            ) : (
              data.recent_applications.map((app) => (
                <li
                  key={app.id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-md text-navy">
                      {app.name}
                    </span>
                    <span className="font-body text-body-sm text-muted-text">
                      Applied for {app.vacancy_title}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="font-body text-body-sm text-muted-text tabular-nums">
                      {formatDate(app.applied_at)}
                    </span>
                    <Link
                      href="/dashboard#applications"
                      className="font-label text-label-sm text-primary hover:text-primary-hover"
                    >
                      Review CV
                    </Link>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>

        {/* Vacancies Closing Soon List (5 cols) */}
        <div id="vacancies" className="lg:col-span-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-headline text-headline-sm text-navy">
              Vacancies Closing Soon
            </h2>
            <Link
              href="/dashboard#vacancies"
              className="font-label text-label-sm text-primary hover:text-primary-hover"
            >
              Manage
            </Link>
          </div>

          <ul className="divide-y divide-outline-variant border-y border-outline-variant">
            {!data ? (
              <li className="py-5 font-body text-body-sm text-muted-text">
                Loading vacancies...
              </li>
            ) : data.closing_vacancies.length === 0 ? (
              <li className="py-5 font-body text-body-sm text-muted-text">
                No open vacancies right now.
              </li>
            ) : (
              data.closing_vacancies.map((vacancy, index) => (
                <li
                  key={vacancy.id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-md text-navy">
                      {vacancy.title}
                    </span>
                    <span className="font-body text-body-sm text-muted-text tabular-nums">
                      {vacancy.openings} Opening
                      {vacancy.openings === 1 ? "" : "s"} ·{" "}
                      {vacancy.applicant_count} applicant
                      {vacancy.applicant_count === 1 ? "" : "s"}
                    </span>
                  </div>
                  {vacancy.deadline && index < 2 ? (
                    <span className="px-2.5 py-0.5 rounded-sm bg-accent text-on-accent font-label text-label-sm tabular-nums shrink-0">
                      {formatShortDate(vacancy.deadline)}
                    </span>
                  ) : (
                    <span className="font-body text-body-sm text-muted-text tabular-nums shrink-0">
                      {formatDate(vacancy.deadline)}
                    </span>
                  )}
                </li>
              ))
            )}
          </ul>
        </div>
      </section>
    </>
  );
}
