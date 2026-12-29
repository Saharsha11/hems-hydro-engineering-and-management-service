import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactBand } from "@/components/ContactBand";
import { ServiceApproachSection } from "@/components/services/detail/ServiceApproachSection";
import { ServiceDetailHero } from "@/components/services/detail/ServiceDetailHero";
import { ServiceDetailOverview } from "@/components/services/detail/ServiceDetailOverview";
import { ServiceFaqSection } from "@/components/services/detail/ServiceFaqSection";
import { ServicePhotoBreak } from "@/components/services/detail/ServicePhotoBreak";
import { ServicePrevNextNav } from "@/components/services/detail/ServicePrevNextNav";
import { ServiceRelatedProjects } from "@/components/services/detail/ServiceRelatedProjects";
import { ServiceScopeSection } from "@/components/services/detail/ServiceScopeSection";
import { SITE_INFO } from "@/data/home";
import {
  SERVICE_FULL_DETAILS,
  getServiceDetailBySlug,
} from "@/data/serviceDetails";

interface ServiceDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return SERVICE_FULL_DETAILS.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: ServiceDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = getServiceDetailBySlug(slug);
  if (!result) {
    return { title: "Service Not Found — HEMS" };
  }

  return {
    title: `${result.current.title} — HEMS Services`,
    description: result.current.heroDescription,
  };
}

export default async function ServiceDetailPage({
  params,
}: ServiceDetailPageProps) {
  const { slug } = await params;
  const result = getServiceDetailBySlug(slug);
  if (!result) {
    notFound();
  }

  const { current, prev, next } = result;

  return (
    <>
      <ServiceDetailHero service={current} />
      <ServiceDetailOverview
        service={current}
        allServices={SERVICE_FULL_DETAILS}
        siteInfo={SITE_INFO}
      />
      <ServiceScopeSection deliverables={current.deliverables} />
      <ServiceApproachSection steps={current.approachSteps} />
      <ServicePhotoBreak photos={current.gallery} />
      <ServiceRelatedProjects projects={current.relatedProjects} />
      <ServiceFaqSection faqs={current.faqs} />
      <ServicePrevNextNav prev={prev} next={next} />
      <ContactBand
        content={{
          headline: current.enquiryHeadline,
          description: current.enquiryDescription,
          ctaLabel: "Enquire About This Service",
          ctaHref: `/contact?service=${encodeURIComponent(current.slug)}`,
        }}
      />
    </>
  );
}
