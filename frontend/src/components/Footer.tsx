import Link from "next/link";
import type { NavLink, SiteInfo } from "@/types/content";

interface FooterProps {
  siteInfo: SiteInfo;
  links: NavLink[];
}

export function Footer({ siteInfo, links }: FooterProps) {
  return (
    <footer className="bg-navy text-on-navy border-t border-on-navy/15">
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 flex flex-col gap-3">
          <span className="font-title text-title-md text-on-navy">
            {siteInfo.fullName}
          </span>
          <p className="font-body text-body-sm text-on-navy/80">
            {siteInfo.footerSummary}
          </p>
        </div>

        <div className="lg:col-span-3 flex flex-col gap-2.5">
          <h3 className="font-label text-label-lg text-on-navy">Address</h3>
          <p className="font-body text-body-sm text-on-navy/80">
            {siteInfo.addressLines.map((line, index) => (
              <span key={line}>
                {line}
                {index < siteInfo.addressLines.length - 1 && <br />}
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
            {siteInfo.email}
            <br />
            {siteInfo.phone}
          </p>
          <p className="font-body text-body-sm text-on-navy/70">
            {siteInfo.officeHours}
          </p>
        </div>
      </div>

      <div className="border-t border-on-navy/15">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="font-body text-body-sm text-on-navy/70">
            {siteInfo.copyright}
          </p>
          <a
            href={siteInfo.adminPortalUrl}
            className="font-body text-body-sm text-on-navy/70 hover:text-on-navy transition-colors duration-state-change"
          >
            Admin Portal
          </a>
        </div>
      </div>
    </footer>
  );
}
