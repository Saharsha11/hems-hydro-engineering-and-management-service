"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArticleIcon,
  AssignmentIcon,
  CloseIcon,
  DashboardIcon,
  EngineeringIcon,
  ExternalLinkIcon,
  GalleryIcon,
  GroupIcon,
  LogoutIcon,
  MailIcon,
  ManageAccountsIcon,
  MenuIcon,
  SearchIcon,
  ServicesIcon,
  SettingsIcon,
  WorkIcon,
} from "@/components/Icons";
import {
  API_BASE_URL,
  clearSession,
  fetchCurrentUser,
  type AdminUser,
} from "@/lib/api";

function resolveLogoUrl(value: string | undefined): string {
  if (!value) return "/hems_logo.svg";
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  if (value.startsWith("/media/")) return `${API_BASE_URL}${value}`;
  return value;
}

const WEBSITE_HOME_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

const NAV_ITEMS = [
  { label: "Overview", href: "/dashboard", icon: DashboardIcon },
  { label: "Pages", href: "/pages", icon: ArticleIcon },
  { label: "Services", href: "/services", icon: ServicesIcon },
  { label: "Projects", href: "/projects", icon: EngineeringIcon },
  { label: "Vacancies", href: "/vacancies", icon: WorkIcon },
  { label: "Applications", href: "/applications", icon: AssignmentIcon },
  { label: "Gallery", href: "/gallery", icon: GalleryIcon },
  { label: "Team", href: "/team", icon: GroupIcon },
  { label: "Enquiries", href: "/enquiries", icon: MailIcon },
  { label: "Users", href: "/users", icon: ManageAccountsIcon },
  { label: "Settings", href: "/settings", icon: SettingsIcon },
];

const ROLE_LABELS: Record<AdminUser["role"], string> = {
  admin: "Administrator",
  editor: "Editor",
  hr: "HR Manager",
};

function getInitials(name: string, email: string) {
  const source = name.trim() || email;
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

interface AdminShellProps {
  children: (user: AdminUser) => ReactNode;
}

export function AdminShell({ children }: AdminShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoUrl, setLogoUrl] = useState("/hems_logo.svg");

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/api/public/settings/`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Record<string, string> | null) => {
        if (!active || !data?.company_logo) return;
        setLogoUrl(resolveLogoUrl(data.company_logo.trim()));
      })
      .catch(() => {
        // Keep default logo
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  useEffect(() => {
    let active = true;
    fetchCurrentUser()
      .then((freshUser) => {
        if (!active) return;
        if (!freshUser) {
          router.replace("/");
          return;
        }
        setUser(freshUser);
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  function handleSignOut() {
    clearSession();
    router.replace("/");
  }

  if (checking && !user) {
    return (
      <div className="min-h-screen bg-soft-background flex items-center justify-center">
        <p className="font-body text-body-md text-muted-text">
          Loading admin console...
        </p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-soft-background">
      {/* Desktop Fixed Navy Sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-30 w-64 h-screen bg-navy text-on-navy flex-col justify-between border-r border-on-navy/10 overflow-hidden">
        <div className="p-5 flex flex-col gap-6">
          <Link href="/dashboard" className="flex items-center gap-3 px-2">
            <div className="bg-background rounded-sm p-1 shrink-0">
              <img
                src={logoUrl}
                alt="HEMS logo"
                width={36}
                height={30}
                className="h-7 w-auto object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-title text-title-md text-on-navy leading-none">
                HEMS
              </span>
              <span className="font-body text-body-sm text-on-navy/70">
                Admin Console
              </span>
            </div>
          </Link>

          <nav aria-label="Admin navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === pathname && !item.href.includes("#");
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={
                    isActive
                      ? "flex items-center gap-3 px-3 py-2 rounded-sm bg-primary text-on-primary font-nav font-semibold text-[15px] leading-5"
                      : "flex items-center gap-3 px-3 py-2 rounded-sm text-on-navy/80 hover:bg-on-navy/10 hover:text-on-navy font-nav font-semibold text-[15px] leading-5 transition-colors"
                  }
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-5 border-t border-on-navy/15 flex flex-col gap-2.5">
          <a
            href={WEBSITE_HOME_URL}
            className="inline-flex items-center gap-2 px-2 py-1 font-body text-body-sm text-on-navy/80 hover:text-on-navy transition-colors"
          >
            <ExternalLinkIcon className="w-4 h-4 shrink-0" />
            <span>View Public Website</span>
          </a>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-2 py-1 font-body text-body-sm text-on-navy/70 hover:text-on-navy transition-colors text-left cursor-pointer"
          >
            <LogoutIcon className="w-4 h-4 shrink-0" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Right-Side Slide-In Drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${
          mobileMenuOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        <div
          className="fixed inset-0 bg-navy/50 backdrop-blur-[1px]"
          onClick={() => setMobileMenuOpen(false)}
        />
        <aside
          className={`fixed top-0 right-0 h-full w-72 max-w-[85vw] bg-navy text-on-navy flex flex-col justify-between shadow-2xl transform transition-transform duration-300 ease-out ${
            mobileMenuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="p-5 flex flex-col gap-6 overflow-y-auto">
            <div className="flex items-center justify-between gap-3 px-2">
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3"
              >
                <div className="bg-background rounded-sm p-1 shrink-0">
                  <img
                    src={logoUrl}
                    alt="HEMS logo"
                    width={36}
                    height={30}
                    className="h-7 w-auto object-contain"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-on-navy leading-none">
                    HEMS
                  </span>
                  <span className="font-body text-body-sm text-on-navy/70">
                    Admin Console
                  </span>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 rounded-sm text-on-navy/80 hover:bg-on-navy/10 hover:text-on-navy transition-colors cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            <nav aria-label="Mobile admin navigation" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === pathname && !item.href.includes("#");
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={isActive ? "page" : undefined}
                    className={
                      isActive
                        ? "flex items-center gap-3 px-3 py-2.5 rounded-sm bg-primary text-on-primary font-nav font-semibold text-[15px] leading-5"
                        : "flex items-center gap-3 px-3 py-2.5 rounded-sm text-on-navy/80 hover:bg-on-navy/10 hover:text-on-navy font-nav font-semibold text-[15px] leading-5 transition-colors"
                    }
                  >
                    <Icon className="w-[18px] h-[18px] shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="p-5 border-t border-on-navy/15 flex flex-col gap-2.5">
            <a
              href={WEBSITE_HOME_URL}
              className="inline-flex items-center gap-2 px-2 py-1 font-body text-body-sm text-on-navy/80 hover:text-on-navy transition-colors"
            >
              <ExternalLinkIcon className="w-4 h-4 shrink-0" />
              <span>View Public Website</span>
            </a>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 px-2 py-1 font-body text-body-sm text-on-navy/70 hover:text-on-navy transition-colors text-left cursor-pointer"
            >
              <LogoutIcon className="w-4 h-4 shrink-0" />
              <span>Sign out</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Fixed Slim White Top Bar */}
        <header className="fixed top-0 left-0 right-0 lg:left-64 z-20 h-[65px] bg-background border-b border-outline-variant px-4 sm:px-8 flex items-center justify-between gap-4 sm:gap-6">
          <div className="relative w-full max-w-md">
            <SearchIcon className="w-[18px] h-[18px] text-muted-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              aria-label="Search admin content"
              placeholder="Search projects, vacancies, or enquiries..."
              className="w-full pl-9 pr-3 py-2 rounded-sm border border-outline bg-soft-background font-body text-body-sm text-navy placeholder:text-muted-text focus:bg-background focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right hidden sm:flex flex-col">
              <span className="font-label text-label-sm text-navy leading-tight">
                {user.name || user.email}
              </span>
              <span className="font-body text-body-sm text-muted-text leading-tight">
                {ROLE_LABELS[user.role] ?? user.role}
              </span>
            </div>
            <div className="w-9 h-9 rounded-sm bg-navy text-on-navy flex items-center justify-center font-label text-label-sm">
              {getInitials(user.name, user.email)}
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-expanded={mobileMenuOpen}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex items-center justify-center p-2 rounded-sm text-navy hover:bg-soft-background transition-colors cursor-pointer"
            >
              <MenuIcon className="w-6 h-6" />
            </button>
          </div>
        </header>

        <main
          id="overview"
          className="flex-1 bg-background pt-[calc(65px+2rem)] sm:pt-[calc(65px+2.5rem)] px-4 sm:px-8 pb-8 sm:pb-10 flex flex-col gap-10"
        >
          {children(user)}
        </main>
      </div>
    </div>
  );
}
