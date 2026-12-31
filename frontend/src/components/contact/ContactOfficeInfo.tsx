"use client";

import { useEffect, useState } from "react";
import {
  ClockIcon,
  LocationPinIcon,
  MailIcon,
  PhoneIcon,
} from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import { fetchPublicJson, type PageSectionsMap } from "@/lib/api";
import type { SiteInfo } from "@/types/content";

interface ContactOfficeInfoProps {
  siteInfo: SiteInfo;
}

export function ContactOfficeInfo({ siteInfo }: ContactOfficeInfoProps) {
  const [address, setAddress] = useState(siteInfo.addressLines.join(", "));
  const [phone, setPhone] = useState(siteInfo.phone);
  const [email, setEmail] = useState(siteInfo.email);
  const [hours, setHours] = useState(siteInfo.officeHours);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchPublicJson<Record<string, string>>("/api/public/settings/"),
      fetchPublicJson<PageSectionsMap>("/api/public/pages/contact/"),
    ]).then(([settings, pages]) => {
      if (!active) return;
      const office = pages?.office_details;
      const nextAddress =
        office?.address?.trim() || settings?.company_address?.trim();
      const nextPhone =
        office?.phone?.trim() || settings?.company_phone?.trim();
      const nextEmail =
        office?.email?.trim() || settings?.company_email?.trim();
      const nextHours =
        office?.hours?.trim() || settings?.company_office_hours?.trim();

      if (nextAddress) setAddress(nextAddress);
      if (nextPhone) setPhone(nextPhone);
      if (nextEmail) setEmail(nextEmail);
      if (nextHours) setHours(nextHours);
    });
    return () => {
      active = false;
    };
  }, []);

  const telHref = `tel:${phone.replace(/[^+\d]/g, "")}`;

  return (
    <Reveal variant="fade-right" duration={750} className="lg:col-span-5">
      <div className="flex flex-col gap-8 text-left">
        <div className="flex flex-col gap-2">
          <h2 className="font-headline text-headline-md text-navy">
            Kathmandu Valley Office
          </h2>
          <p className="font-body text-body-md text-body-text">
            Our civil, hydraulic, and geotechnical engineering teams operate
            from {address}.
          </p>
        </div>

        <div className="border-t border-outline-variant divide-y divide-outline-variant">
          <div className="py-5 flex items-start gap-4">
            <LocationPinIcon className="w-[22px] h-[22px] text-primary mt-0.5 shrink-0" />
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-md text-navy">
                Office Address
              </span>
              <p className="font-body text-body-md text-body-text">{address}</p>
            </div>
          </div>

          <div className="py-5 flex items-start gap-4">
            <PhoneIcon className="w-[22px] h-[22px] text-primary mt-0.5 shrink-0" />
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-md text-navy">Phone</span>
              <a
                href={telHref}
                className="font-body text-body-md text-body-text hover:text-primary tabular-nums transition-colors duration-300"
              >
                {phone}
              </a>
            </div>
          </div>

          <div className="py-5 flex items-start gap-4">
            <MailIcon className="w-[22px] h-[22px] text-primary mt-0.5 shrink-0" />
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-md text-navy">Email</span>
              <a
                href={`mailto:${email}`}
                className="font-body text-body-md text-body-text hover:text-primary transition-colors duration-300"
              >
                {email}
              </a>
            </div>
          </div>

          <div className="py-5 flex items-start gap-4">
            <ClockIcon className="w-[22px] h-[22px] text-primary mt-0.5 shrink-0" />
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-md text-navy">
                Office Hours
              </span>
              <p className="font-body text-body-md text-body-text">{hours}</p>
              <p className="font-body text-body-sm text-muted-text">
                Closed Saturdays and public holidays
              </p>
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
