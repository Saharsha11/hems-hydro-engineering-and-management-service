"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CloseIcon, MenuIcon } from "@/components/Icons";
import type { NavLink, SiteInfo } from "@/types/content";

interface NavbarProps {
  siteInfo: SiteInfo;
  links: NavLink[];
  activeHref?: string;
}

export function Navbar({ siteInfo, links, activeHref }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const currentHref = activeHref ?? pathname;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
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
              src="/hems_logo.svg?v=2"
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

      {mobileOpen && (
        <div className="lg:hidden border-t border-outline-variant bg-background">
          <nav
            aria-label="Mobile navigation"
            className="max-w-7xl mx-auto px-6 py-4 flex flex-col gap-3"
          >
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
                      ? "font-nav font-semibold text-[15.5px] leading-5 text-primary py-1"
                      : "font-nav font-semibold text-[15.5px] leading-5 text-body-text hover:text-primary py-1 transition-colors duration-state-change"
                  }
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="sm:hidden mt-2 inline-flex items-center justify-center px-5 py-2.5 rounded-sm bg-primary text-on-primary font-nav font-semibold text-[15.5px] leading-5 hover:bg-primary-hover transition-colors duration-state-change"
            >
              Contact us
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
