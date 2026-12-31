import type { Metadata } from "next";
import { DynamicCareers } from "@/components/careers/DynamicCareers";

export const metadata: Metadata = {
  title: "HEMS — Careers",
  description:
    "Work alongside civil, hydraulic, geotechnical, and SCADA specialists in our Mid-Baneshwor, Kathmandu office and across Himalayan river basins.",
};

export default function CareersPage() {
  return <DynamicCareers />;
}
