import type { Metadata } from "next";
import { DynamicProjects } from "@/components/projects/DynamicProjects";

export const metadata: Metadata = {
  title: "Projects — HEMS Hydro Engineering & Management Service",
  description:
    "Representative river-basin, dam safety, municipal water, and telemetry mandates delivered across Nepal since 2017.",
};

export default function ProjectsPage() {
  return <DynamicProjects />;
}
