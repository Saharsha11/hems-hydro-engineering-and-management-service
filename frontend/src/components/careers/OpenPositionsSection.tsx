"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowForwardIcon,
  BriefcaseIcon,
  CalendarIcon,
  LocationPinIcon,
  SearchIcon,
  UsersIcon,
} from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import type { VacancyItem } from "@/types/content";

interface OpenPositionsSectionProps {
  vacancies: VacancyItem[];
  departments: string[];
  jobTypes: string[];
}

export function OpenPositionsSection({
  vacancies,
  departments,
  jobTypes,
}: OpenPositionsSectionProps) {
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("all");
  const [jobType, setJobType] = useState("all");

  const normalizedQuery = query.trim().toLowerCase();
  const visibleVacancies = vacancies.filter((vacancy) => {
    const matchesQuery =
      !normalizedQuery ||
      vacancy.title.toLowerCase().includes(normalizedQuery) ||
      vacancy.department.toLowerCase().includes(normalizedQuery) ||
      vacancy.location.toLowerCase().includes(normalizedQuery);
    const matchesDept =
      department === "all" || vacancy.department === department;
    const matchesType = jobType === "all" || vacancy.jobType === jobType;
    return matchesQuery && matchesDept && matchesType;
  });

  function resetFilters() {
    setQuery("");
    setDepartment("all");
    setJobType("all");
  }

  return (
    <section
      id="open-positions"
      className="scroll-mt-24 bg-background py-24 border-b border-outline-variant overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 flex flex-col gap-10">
        <Reveal variant="fade-up" duration={700}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md text-primary uppercase tracking-wider">
                Open Positions
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
                Current Engineering Vacancies
              </h2>
            </div>
            <span className="font-body text-body-md text-muted-text tabular-nums">
              Showing {visibleVacancies.length} of {vacancies.length} positions
            </span>
          </div>
        </Reveal>

        <Reveal variant="fade-up" delay={100} duration={700}>
          <div className="bg-soft-background border border-outline-variant rounded-sm p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-5 flex flex-col gap-1.5">
              <label
                htmlFor="job-search"
                className="font-label text-label-sm text-navy"
              >
                Search by role or keyword
              </label>
              <div className="relative">
                <SearchIcon className="w-[18px] h-[18px] text-muted-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="job-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. Hydraulic, SCADA, Geologist..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy placeholder:text-muted-text focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-4 flex flex-col gap-1.5">
              <label
                htmlFor="dept-filter"
                className="font-label text-label-sm text-navy"
              >
                Department
              </label>
              <select
                id="dept-filter"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                <option value="all">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 flex flex-col gap-1.5">
              <label
                htmlFor="type-filter"
                className="font-label text-label-sm text-navy"
              >
                Job Type
              </label>
              <select
                id="type-filter"
                value={jobType}
                onChange={(e) => setJobType(e.target.value)}
                className="w-full px-3 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                <option value="all">All Types</option>
                {jobTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Reveal>

        {visibleVacancies.length > 0 ? (
          <div className="flex flex-col gap-4">
            {visibleVacancies.map((vacancy, index) => (
              <Reveal
                key={vacancy.slug}
                variant="fade-up"
                delay={Math.min(index, 3) * 90}
                duration={700}
              >
                <article className="bg-background border border-outline-variant rounded-sm p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 transition-all duration-300 ease-out hover:border-primary hover:shadow-md hover:shadow-navy/5">
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-label text-label-sm text-primary">
                        {vacancy.department}
                      </span>
                      {vacancy.closingSoon && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-sm bg-accent text-on-accent font-label text-label-sm">
                          Closing Soon
                        </span>
                      )}
                    </div>
                    <h3 className="font-title text-title-md text-navy">
                      {vacancy.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-muted-text">
                      <span className="font-body text-body-sm inline-flex items-center gap-1.5">
                        <LocationPinIcon className="w-4 h-4 shrink-0" />
                        {vacancy.location}
                      </span>
                      <span className="font-body text-body-sm inline-flex items-center gap-1.5">
                        <BriefcaseIcon className="w-4 h-4 shrink-0" />
                        {vacancy.jobType}
                      </span>
                      <span className="font-body text-body-sm tabular-nums inline-flex items-center gap-1.5">
                        <UsersIcon className="w-4 h-4 shrink-0" />
                        {vacancy.openings} Opening
                        {vacancy.openings === 1 ? "" : "s"}
                      </span>
                      <span className="font-body text-body-sm tabular-nums inline-flex items-center gap-1.5">
                        <CalendarIcon className="w-4 h-4 shrink-0" />
                        Deadline: {vacancy.deadline}
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <Link
                      href={`/careers/${vacancy.slug}`}
                      className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors duration-300"
                    >
                      <span>View Role</span>
                      <ArrowForwardIcon className="w-[18px] h-[18px] transition-transform duration-300 ease-out group-hover:translate-x-1" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="bg-soft-background border border-outline-variant rounded-sm p-12 text-center flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-sm bg-background border border-outline-variant flex items-center justify-center text-navy">
              <BriefcaseIcon className="w-6 h-6" />
            </div>
            <div className="flex flex-col gap-1.5 max-w-md">
              <h3 className="font-title text-title-md text-navy">
                No matching openings right now
              </h3>
              <p className="font-body text-body-md text-body-text">
                Try clearing your filters or send a general CV to our
                engineering desk below.
              </p>
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2.5 rounded-sm bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors duration-300 cursor-pointer"
            >
              Show all open positions
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
