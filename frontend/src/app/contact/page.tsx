import { Suspense } from "react";
import type { Metadata } from "next";
import { ContactHeader } from "@/components/contact/ContactHeader";
import { ContactOfficeInfo } from "@/components/contact/ContactOfficeInfo";
import { EnquiryForm } from "@/components/contact/EnquiryForm";
import { OfficeMapSection } from "@/components/contact/OfficeMapSection";
import { SITE_INFO } from "@/data/home";

export const metadata: Metadata = {
  title: "Contact Us — HEMS Hydro Engineering & Management Service",
  description:
    "Reach our Kathmandu Valley engineering office for project feasibility enquiries, dam safety reviews, or tender consultations.",
};

export default function ContactPage() {
  return (
    <>
      <ContactHeader />

      <section className="bg-background py-20 border-b border-outline-variant overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <ContactOfficeInfo siteInfo={SITE_INFO} />
          <Suspense
            fallback={
              <div className="lg:col-span-7 bg-soft-background border border-outline-variant border-t-4 border-t-navy rounded-sm p-8 lg:p-10 min-h-[420px]" />
            }
          >
            <EnquiryForm />
          </Suspense>
        </div>
      </section>

      <OfficeMapSection />
    </>
  );
}
