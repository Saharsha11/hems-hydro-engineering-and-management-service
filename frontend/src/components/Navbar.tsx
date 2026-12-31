"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CloseIcon,
  FacebookLogo,
  LinkedInLogo,
  LocationPinIcon,
  MenuIcon,
  PhoneIcon,
} from "@/components/Icons";
import type { NavLink, SiteInfo } from "@/types/content";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

const DEFAULT_FACEBOOK_URL = "https://facebook.com/hemsnepal";
const DEFAULT_LINKEDIN_URL = "https://linkedin.com/company/hems-nepal";

interface TopBarData {
  address: string;
  phone: string;
  facebookUrl: string;
  linkedinUrl: string;
  logoUrl: string;
}

function resolveLogoUrl(value: string | undefined): string {
  if (!value) return "/hems_logo.svg?v=2";
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  if (value.startsWith("/media/")) return `${API_BASE_URL}${value}`;
  return value;
}

interface NavbarProps {
  siteInfo: SiteInfo;
  links: NavLink[];
  activeHref?: string;
}

export function Navbar({ siteInfo, links, activeHref }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [topBar, setTopBar] = useState<TopBarData>({
    address: siteInfo.addressLines.join(", "),
    phone: siteInfo.phone,
    facebookUrl: DEFAULT_FACEBOOK_URL,
    linkedinUrl: DEFAULT_LINKEDIN_URL,
    logoUrl: "/hems_logo.svg?v=2",
  });
  const pathname = usePathname();
  const currentHref = activeHref ?? pathname;

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/api/public/settings/`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Record<string, string> | null) => {
        if (!active || !data) return;
        setTopBar((prev) => ({
          address: data.company_address?.trim() || prev.address,
          phone: data.company_phone?.trim() || prev.phone,
          facebookUrl: data.social_facebook?.trim() || prev.facebookUrl,
          linkedinUrl: data.social_linkedin?.trim() || prev.linkedinUrl,
          logoUrl: data.company_logo?.trim()
            ? resolveLogoUrl(data.company_logo.trim())
            : prev.logoUrl,
        }));
      })
      .catch(() => {
        // Keep defaults if backend API is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <>
      {/* Top Info Bar (scrolls away cleanly above the sticky navbar — zero jitter) */}
      <div className="bg-navy text-on-navy border-b border-on-navy/10">
        <div className="max-w-7xl mx-auto px-6 py-2 flex items-center justify-between gap-4 text-[13px] leading-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-on-navy/90 truncate">
              <LocationPinIcon className="w-3.5 h-3.5 text-accent shrink-0" />
              <span className="truncate">{topBar.address}</span>
            </span>
            <a
              href={`tel:${topBar.phone.replace(/[^\d+]/g, "")}`}
              className="hidden sm:inline-flex items-center gap-1.5 text-on-navy/90 hover:text-on-navy transition-colors"
            >
              <PhoneIcon className="w-3.5 h-3.5 text-accent shrink-0" />
              <span>{topBar.phone}</span>
            </a>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {topBar.facebookUrl && (
              <a
                href={topBar.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="HEMS on Facebook"
                className="inline-flex items-center justify-center rounded-full transition-transform duration-200 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <FacebookLogo className="w-5 h-5" />
              </a>
            )}
            {topBar.linkedinUrl && (
              <a
                href={topBar.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="HEMS on LinkedIn"
                className="inline-flex items-center justify-center rounded-sm transition-transform duration-200 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <LinkedInLogo className="w-5 h-5" />
              </a>
            )}
          </div>
        </div>
      </div>

      <header
        className={`sticky top-0 z-30 bg-background border-b border-outline-variant transition-shadow duration-200 ease-out ${
          scrolled ? "shadow-md shadow-navy/10" : "shadow-none"
        }`}
      >

      <div className="max-w-7xl mx-auto px-6 py-2 flex items-center justify-between gap-6">
        <div className="flex items-center lg:flex-1">
          <Link
            href="/"
            aria-label={siteInfo.fullName}
            className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
          >
            <img
              src={topBar.logoUrl}
              alt={siteInfo.fullName}
              width={86}
              height={72}
              className="h-16 sm:h-[72px] w-auto shrink-0 object-contain transition-transform duration-200 ease-out hover:scale-110"
            />
          </Link>
        </div>

        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center justify-center gap-7"
        >
          {links.map((link) => {
            const isActive = link.href === currentHref;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={`relative pb-1 font-nav font-semibold text-[15.5px] leading-5 transition-colors duration-state-change after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-full after:bg-primary after:origin-left after:scale-x-0 after:transition-transform after:duration-400 after:ease-out hover:after:scale-x-100 focus-visible:after:scale-x-100 ${
                  isActive
                    ? "text-primary"
                    : "text-body-text hover:text-primary"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center justify-end gap-4 lg:flex-1">
          <Link
            href="/contact"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-sm bg-primary text-on-primary font-nav font-semibold text-[15.5px] leading-5 hover:bg-primary-hover transition-colors duration-state-change"
          >
            Contact us
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="lg:hidden inline-flex items-center justify-center p-2 rounded-sm text-navy hover:bg-soft-background transition-colors duration-state-change"
          >
            {mobileOpen ? (
              <CloseIcon className="w-6 h-6" />
            ) : (
              <MenuIcon className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Right-Side Slide-In Drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${
          mobileOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!mobileOpen}
      >
        <div
          className="fixed inset-0 bg-navy/45 backdrop-blur-[1px]"
          onClick={() => setMobileOpen(false)}
        />
        <aside
          className={`fixed top-0 right-0 h-full w-72 max-w-[85vw] bg-background border-l border-outline-variant shadow-2xl flex flex-col justify-between p-6 transform transition-transform duration-300 ease-out ${
            mobileOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between pb-4 border-b border-outline-variant">
              <img
                src={topBar.logoUrl}
                alt={siteInfo.fullName}
                width={58}
                height={48}
                className="h-12 w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex items-center justify-center p-2 rounded-sm text-navy hover:bg-soft-background transition-colors duration-state-change"
              >
                <CloseIcon className="w-6 h-6" />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
              {links.map((link) => {
                const isActive = link.href === currentHref;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={
                      isActive
                        ? "px-3 py-2.5 rounded-sm bg-primary-tint font-nav font-semibold text-[15.5px] leading-5 text-primary"
                        : "px-3 py-2.5 rounded-sm font-nav font-semibold text-[15.5px] leading-5 text-body-text hover:bg-soft-background hover:text-primary transition-colors duration-state-change"
                    }
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                href="/contact"
                aria-current={currentHref === "/contact" ? "page" : undefined}
                onClick={() => setMobileOpen(false)}
                className={
                  currentHref === "/contact"
                    ? "px-3 py-2.5 rounded-sm bg-primary-tint font-nav font-semibold text-[15.5px] leading-5 text-primary"
                    : "px-3 py-2.5 rounded-sm font-nav font-semibold text-[15.5px] leading-5 text-body-text hover:bg-soft-background hover:text-primary transition-colors duration-state-change"
                }
              >
                Contact us
              </Link>
            </nav>
          </div>
        </aside>
      </div>
    </header>
    </>
  );
}
