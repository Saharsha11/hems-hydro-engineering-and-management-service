import type { Metadata } from "next";
import { ContactBand } from "@/components/ContactBand";
import { AboutHeroSection } from "@/components/about/AboutHeroSection";
import { CompanyStorySection } from "@/components/about/CompanyStorySection";
import { CoreValuesSection } from "@/components/about/CoreValuesSection";
import { MissionVisionSection } from "@/components/about/MissionVisionSection";
import { TeamSection } from "@/components/about/TeamSection";
import {
  ABOUT_CONTACT_BAND_CONTENT,
  ABOUT_HERO_CONTENT,
  COMPANY_STORY_CONTENT,
  CORE_VALUES,
  DEFAULT_TEAM_MEMBERS,
  MISSION_VISION_CONTENT,
} from "@/data/about";

export const metadata: Metadata = {
  title: "About Us — HEMS Hydro Engineering & Management Service",
  description:
    "An independent civil, hydraulic, and water infrastructure consultancy established in 2017 in Kathmandu Valley, Nepal.",
};

export default function AboutPage() {
  return (
    <>
      <AboutHeroSection content={ABOUT_HERO_CONTENT} />
      <CompanyStorySection content={COMPANY_STORY_CONTENT} />
      <MissionVisionSection content={MISSION_VISION_CONTENT} />
      <CoreValuesSection values={CORE_VALUES} />
      <TeamSection members={DEFAULT_TEAM_MEMBERS} />
      <ContactBand content={ABOUT_CONTACT_BAND_CONTENT} />
    </>
  );
}
