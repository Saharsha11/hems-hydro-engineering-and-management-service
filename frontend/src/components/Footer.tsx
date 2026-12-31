"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { NavLink, SiteInfo } from "@/types/content";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

interface FooterProps {
  siteInfo: SiteInfo;
  links: NavLink[];
}

interface DynamicFooterInfo {
  fullName: string;
  footerSummary: string;
  addressLines: string[];
  email: string;
  phone: string;
  officeHours: string;
  copyright: string;
}

export function Footer({ siteInfo, links }: FooterProps) {
  const [info, setInfo] = useState<DynamicFooterInfo>({
    fullName: siteInfo.fullName,
    footerSummary: siteInfo.footerSummary,
    addressLines: siteInfo.addressLines,
    email: siteInfo.email,
    phone: siteInfo.phone,
    officeHours: siteInfo.officeHours,
    copyright: siteInfo.copyright,
  });

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/api/public/settings/`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Record<string, string> | null) => {
        if (!active || !data) return;
        setInfo((prev) => ({
          fullName: data.company_legal_name?.trim() || prev.fullName,
          footerSummary:
            data.company_footer_summary?.trim() || prev.footerSummary,
          addressLines: data.company_address?.trim()
            ? data.company_address
                .split(/\r?\n/)
                .map((line) => line.trim())
                .filter(Boolean)
            : prev.addressLines,
          email: data.company_email?.trim() || prev.email,
          phone: data.company_phone?.trim() || prev.phone,
          officeHours: data.company_office_hours?.trim() || prev.officeHours,
          copyright: data.company_copyright?.trim() || prev.copyright,
        }));
      })
      .catch(() => {
        // Keep static defaults if backend API is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <footer className="bg-navy text-on-navy border-t border-on-navy/15">
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 flex flex-col gap-3">
          <span className="font-title text-title-md text-on-navy">
            {info.fullName}
          </span>
          <p className="font-body text-body-sm text-on-navy/80">
            {info.footerSummary}
          </p>
        </div>

        <div className="lg:col-span-3 flex flex-col gap-2.5">
          <h3 className="font-label text-label-lg text-on-navy">Address</h3>
          <p className="font-body text-body-sm text-on-navy/80">
            {info.addressLines.map((line, index) => (
              <span key={`${line}-${index}`}>
                {line}
                {index < info.addressLines.length - 1 && <br />}
              </span>
            ))}
          </p>
        </div>

        <div className="lg:col-span-2 flex flex-col gap-2.5">
          <h3 className="font-label text-label-lg text-on-navy">Links</h3>
          <ul className="flex flex-col gap-2">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="font-body text-body-sm text-on-navy/80 hover:text-on-navy transition-colors duration-state-change"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3 flex flex-col gap-2.5">
          <h3 className="font-label text-label-lg text-on-navy">Contacts</h3>
          <p className="font-body text-body-sm text-on-navy/80">
            <a
              href={`mailto:${info.email}`}
              className="hover:text-on-navy transition-colors duration-state-change"
            >
              {info.email}
            </a>
            <br />
            <a
              href={`tel:${info.phone.replace(/[^\d+]/g, "")}`}
              className="hover:text-on-navy transition-colors duration-state-change"
            >
              {info.phone}
            </a>
          </p>
          <p className="font-body text-body-sm text-on-navy/70">
            {info.officeHours}
          </p>
        </div>
      </div>

      <div className="border-t border-on-navy/15">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between gap-4">
          <p className="font-body text-body-sm text-on-navy/70">
            {info.copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}
