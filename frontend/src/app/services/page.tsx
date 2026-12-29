import type { Metadata } from "next";
import { ContactBand } from "@/components/ContactBand";
import { ServicesDirectory } from "@/components/services/ServicesDirectory";
import { ServicesIntroHeader } from "@/components/services/ServicesIntroHeader";
import {
  DEFAULT_SERVICE_DETAILS,
  SERVICES_CONTACT_BAND_CONTENT,
  SERVICES_INTRO_CONTENT,
} from "@/data/services";

export const metadata: Metadata = {
  title: "Services — HEMS Hydro Engineering & Management Service",
  description:
    "Six specialized engineering disciplines supporting hydropower developers, public water utilities, and watershed authorities across Nepal.",
};

export default function ServicesPage() {
  return (
    <>
      <ServicesIntroHeader content={SERVICES_INTRO_CONTENT} />
      <ServicesDirectory services={DEFAULT_SERVICE_DETAILS} />
      <ContactBand content={SERVICES_CONTACT_BAND_CONTENT} />
    </>
  );
}
