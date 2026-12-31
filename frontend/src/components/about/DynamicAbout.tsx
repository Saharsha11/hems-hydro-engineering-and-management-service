"use client";

import { useEffect, useState } from "react";
import { AboutHeroSection } from "@/components/about/AboutHeroSection";
import { CompanyStorySection } from "@/components/about/CompanyStorySection";
import { CoreValuesSection } from "@/components/about/CoreValuesSection";
import { MissionVisionSection } from "@/components/about/MissionVisionSection";
import { TeamSection } from "@/components/about/TeamSection";
import {
  ABOUT_HERO_CONTENT,
  COMPANY_STORY_CONTENT,
  CORE_VALUES,
  MISSION_VISION_CONTENT,
} from "@/data/about";
import {
  fetchPublicJson,
  resolveMediaUrl,
  type ApiTeamMember,
  type PageSectionsMap,
} from "@/lib/api";
import type {
  CoreValueItem,
  MissionVisionContent,
  PageHeroContent,
  TeamMemberItem,
} from "@/types/content";

function parseValue(raw: string, fallback: CoreValueItem): CoreValueItem {
  const parts = raw.split(/\s*[—–-]\s*/);
  if (parts.length >= 2) {
    return {
      ...fallback,
      title: parts[0].trim() || fallback.title,
      description: parts.slice(1).join(" — ").trim() || fallback.description,
    };
  }
  return { ...fallback, title: raw.trim() || fallback.title };
}

export function DynamicAbout() {
  const [loading, setLoading] = useState(true);
  const [hero, setHero] = useState<PageHeroContent>(ABOUT_HERO_CONTENT);
  const [missionVision, setMissionVision] =
    useState<MissionVisionContent>(MISSION_VISION_CONTENT);
  const [coreValues, setCoreValues] = useState<CoreValueItem[]>(CORE_VALUES);
  const [team, setTeam] = useState<TeamMemberItem[]>([]);

  useEffect(() => {
    let active = true;

    Promise.all([
      fetchPublicJson<PageSectionsMap>("/api/public/pages/about/"),
      fetchPublicJson<ApiTeamMember[]>("/api/public/team/"),
    ])
      .then(([sections, apiTeam]) => {
        if (!active) return;

        if (sections?.hero) {
          const h = sections.hero;
          setHero((prev) => ({
            ...prev,
            headline: h.headline?.trim() || prev.headline,
            description: h.subheadline?.trim() || prev.description,
            image: resolveMediaUrl(h.image?.trim()) || prev.image,
          }));
        }

        if (sections?.mission_vision) {
          const mv = sections.mission_vision;
          setMissionVision((prev) => ({
            mission: {
              ...prev.mission,
              statement: mv.mission?.trim() || prev.mission.statement,
            },
            vision: {
              ...prev.vision,
              statement: mv.vision?.trim() || prev.vision.statement,
            },
          }));
        }

        if (sections?.core_values) {
          setCoreValues((prev) =>
            prev.map((item, idx) => {
              const raw = sections.core_values[`val_${idx + 1}`]?.trim();
              return raw ? parseValue(raw, item) : item;
            })
          );
        }

        if (apiTeam) {
          setTeam(
            apiTeam.map((m) => ({
              name: m.name,
              position: m.position,
              photo: resolveMediaUrl(m.photo) || "/images/team_rajesh_shrestha.avif",
              photoAlt: m.name,
            }))
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-background flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
      </div>
    );
  }

  return (
    <>
      <AboutHeroSection content={hero} />
      <CompanyStorySection content={COMPANY_STORY_CONTENT} />
      <MissionVisionSection content={missionVision} />
      <CoreValuesSection values={coreValues} />
      <TeamSection members={team} />
    </>
  );
}
