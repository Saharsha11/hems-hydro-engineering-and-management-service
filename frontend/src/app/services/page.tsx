import type { Metadata } from "next";
import { DynamicServices } from "@/components/services/DynamicServices";

export const metadata: Metadata = {
  title: "Services — HEMS Hydro Engineering & Management Service",
  description:
    "Six specialized engineering disciplines supporting hydropower developers, public water utilities, and watershed authorities across Nepal.",
};

export default function ServicesPage() {
  return <DynamicServices />;
}
