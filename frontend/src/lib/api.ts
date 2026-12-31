export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export function resolveMediaUrl(value: string | null | undefined): string {
  if (!value) return "";
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  if (value.startsWith("/media/")) return `${API_BASE_URL}${value}`;
  return value;
}

export async function fetchPublicJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export interface ApiService {
  id: number;
  title: string;
  slug: string;
  description: string;
  key_tasks: string[];
  image: string | null;
  sort_order: number;
}

export interface ApiProjectPhoto {
  id: number;
  image: string;
  caption: string;
  sort_order: number;
}

export interface ApiProject {
  id: number;
  title: string;
  slug: string;
  type: string;
  location: string;
  client: string;
  capacity: string;
  year: number | null;
  status: "ongoing" | "completed";
  overview: string;
  scope: string;
  cover_image: string | null;
  is_featured: boolean;
  photos: ApiProjectPhoto[];
}

export interface ApiAlbumPhoto {
  id: number;
  image: string;
  caption: string;
  sort_order: number;
}

export interface ApiAlbum {
  id: number;
  title: string;
  slug: string;
  category: "projects" | "fieldwork" | "training" | "events";
  description: string;
  location: string;
  event_date: string | null;
  cover_image: string | null;
  is_featured: boolean;
  photo_count: number;
  photos: ApiAlbumPhoto[];
}

export interface ApiTeamMember {
  id: number;
  name: string;
  position: string;
  photo: string | null;
  sort_order: number;
}

export interface ApiVacancy {
  id: number;
  title: string;
  slug: string;
  department: string;
  location: string;
  job_type: string;
  openings: number;
  salary: string;
  overview: string;
  responsibilities: string;
  requirements: string;
  qualifications: string;
  benefits: string;
  deadline: string | null;
  status: string;
  applicant_count: number;
}

export type PageSectionsMap = Record<string, Record<string, string>>;
