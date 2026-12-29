import { AboutSection } from "@/components/AboutSection";
import { ContactBand } from "@/components/ContactBand";
import { HeroSection } from "@/components/HeroSection";
import { ProjectsSection } from "@/components/ProjectsSection";
import { ServicesSection } from "@/components/ServicesSection";
import {
  ABOUT_CONTENT,
  CONTACT_BAND_CONTENT,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  HERO_CONTENT,
} from "@/data/home";

export default function HomePage() {
  return (
    <>
      <HeroSection content={HERO_CONTENT} />
      <AboutSection content={ABOUT_CONTENT} />
      <ServicesSection services={DEFAULT_SERVICES} />
      <ProjectsSection projects={DEFAULT_PROJECTS} />
      <ContactBand content={CONTACT_BAND_CONTENT} />
    </>
  );
}
