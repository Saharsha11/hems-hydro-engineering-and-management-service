import {
  ClockIcon,
  LocationPinIcon,
  MailIcon,
  PhoneIcon,
} from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import type { SiteInfo } from "@/types/content";

interface ContactOfficeInfoProps {
  siteInfo: SiteInfo;
}

export function ContactOfficeInfo({ siteInfo }: ContactOfficeInfoProps) {
  const telHref = `tel:${siteInfo.phone.replace(/[^+\d]/g, "")}`;

  return (
    <Reveal variant="fade-right" duration={750} className="lg:col-span-5">
      <div className="flex flex-col gap-8 text-left">
        <div className="flex flex-col gap-2">
          <h2 className="font-headline text-headline-md text-navy">
            Kathmandu Valley Office
          </h2>
          <p className="font-body text-body-md text-body-text">
            Our civil, hydraulic, and geotechnical engineering teams operate
            from Mid-Baneshwor, Kathmandu, Nepal.
          </p>
        </div>

        <div className="border-t border-outline-variant divide-y divide-outline-variant">
          <div className="py-5 flex items-start gap-4">
            <LocationPinIcon className="w-[22px] h-[22px] text-primary mt-0.5 shrink-0" />
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-md text-navy">
                Office Address
              </span>
              <p className="font-body text-body-md text-body-text">
                {siteInfo.addressLines.map((line, index) => (
                  <span key={line}>
                    {line}
                    {index < siteInfo.addressLines.length - 1 && <br />}
                  </span>
                ))}
              </p>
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
                {siteInfo.phone}
              </a>
            </div>
          </div>

          <div className="py-5 flex items-start gap-4">
            <MailIcon className="w-[22px] h-[22px] text-primary mt-0.5 shrink-0" />
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-md text-navy">Email</span>
              <a
                href={`mailto:${siteInfo.email}`}
                className="font-body text-body-md text-body-text hover:text-primary transition-colors duration-300"
              >
                {siteInfo.email}
              </a>
            </div>
          </div>

          <div className="py-5 flex items-start gap-4">
            <ClockIcon className="w-[22px] h-[22px] text-primary mt-0.5 shrink-0" />
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-md text-navy">
                Office Hours
              </span>
              <p className="font-body text-body-md text-body-text">
                Sunday – Friday, 09:30 – 17:30 NPT
              </p>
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
