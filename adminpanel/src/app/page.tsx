import type { Metadata } from "next";
import { ArrowBackIcon } from "@/components/Icons";
import { SignInForm } from "@/components/auth/SignInForm";

export const metadata: Metadata = {
  title: "HEMS Admin — Sign In",
  description:
    "Authorized staff sign-in for Hydro Engineering and Management Service Pvt. Ltd.",
};

const WEBSITE_HOME_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default function AdminSignInPage() {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12">
      {/* Left Split: Site Photo with Solid Navy Footer Strip */}
      <div className="lg:col-span-6 relative bg-navy flex flex-col justify-between min-h-80 lg:min-h-screen border-r border-outline-variant">
        <div className="flex-1 overflow-hidden">
          <img
            src="/images/hero_hydro_dam.avif"
            alt="Hydropower dam headworks in Nepal"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="bg-navy text-on-navy px-10 py-8 border-t border-on-navy/15 flex flex-col gap-2">
          <span className="font-label text-label-sm text-on-navy/75 uppercase tracking-wider">
            Hydro Engineering &amp; Management Service Pvt. Ltd.
          </span>
          <p className="font-title text-title-md text-on-navy">
            Corporate Website &amp; Content Operations Console
          </p>
          <span className="font-body text-body-sm text-on-navy/70">
            Mid-Baneshwor, Kathmandu, Nepal
          </span>
        </div>
      </div>

      {/* Right Split: Flat White Login Form */}
      <main className="lg:col-span-6 bg-background flex flex-col justify-center px-8 sm:px-16 lg:px-24 py-16">
        <div className="w-full max-w-md mx-auto flex flex-col gap-8">
          <div className="flex items-center gap-3.5">
            <img
              src="/hems_logo.svg"
              alt="HEMS logo"
              width={62}
              height={52}
              className="h-12 sm:h-[52px] w-auto shrink-0 object-contain"
            />
            <div className="flex flex-col">
              <span className="font-title text-title-md text-navy leading-none">
                HEMS Admin
              </span>
              <span className="font-body text-body-sm text-muted-text mt-1">
                Authorized staff sign-in
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
              Sign in
            </h1>
            <p className="font-body text-body-md text-muted-text">
              Enter your HEMS corporate email and password to manage site pages,
              projects, and vacancies.
            </p>
          </div>

          <SignInForm />

          <div className="pt-6 border-t border-outline-variant flex items-center justify-between">
            <a
              href={WEBSITE_HOME_URL}
              className="group inline-flex items-center gap-1.5 font-body text-body-sm text-muted-text hover:text-primary transition-colors"
            >
              <ArrowBackIcon className="w-4 h-4 transition-transform duration-200 ease-out group-hover:-translate-x-0.5" />
              <span>Return to HEMS website</span>
            </a>
            <span className="font-body text-body-sm text-muted-text">
              © 2026 HEMS
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
