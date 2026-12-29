export interface NavLink {
  label: string;
  href: string;
}

export interface ServiceItem {
  slug: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  href?: string;
}

export interface ProjectItem {
  slug: string;
  title: string;
  location: string;
  image: string;
  imageAlt: string;
  isFeatured?: boolean;
  href?: string;
}

export interface HeroContent {
  headline: string;
  description: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface AboutContent {
  headline: string;
  description: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface ContactBandContent {
  headline: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface SiteInfo {
  shortName: string;
  tagline: string;
  fullName: string;
  footerSummary: string;
  addressLines: string[];
  email: string;
  phone: string;
  officeHours: string;
  copyright: string;
  adminPortalUrl: string;
}

export interface PageHeroContent {
  headline: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface CompanyStoryContent {
  headline: string;
  paragraphs: string[];
  image: string;
  imageAlt: string;
}

export interface MissionVisionContent {
  mission: {
    eyebrow: string;
    statement: string;
    footnote: string;
  };
  vision: {
    eyebrow: string;
    statement: string;
    footnote: string;
  };
}

export type CoreValueIcon = "precision" | "integrity" | "stewardship" | "craft";

export interface CoreValueItem {
  number: string;
  label: string;
  icon: CoreValueIcon;
  title: string;
  description: string;
  footnote: string;
}

export interface TeamMemberItem {
  name: string;
  position: string;
  photo: string;
  photoAlt: string;
}

export interface ServiceDetailItem extends ServiceItem {
  category: string;
  navLabel: string;
  keyTasks: string[];
}

export interface ServicesIntroContent {
  eyebrow: string;
  headline: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface ServiceDeliverable {
  title: string;
  description: string;
}

export interface ServiceApproachStep {
  number: string;
  title: string;
  description: string;
}

export interface ServicePhotoItem {
  image: string;
  alt: string;
  caption: string;
}

export interface ServiceRelatedProject {
  slug: string;
  region: string;
  title: string;
  summary?: string;
  image: string;
  imageAlt: string;
}

export interface ServiceFaqItem {
  question: string;
  answer: string;
}

export interface ServiceFullDetail {
  slug: string;
  title: string;
  navLabel: string;
  heroDescription: string;
  heroImage: string;
  heroImageAlt: string;
  overviewHeadline: string;
  overviewParagraphs: string[];
  directDeskNote: string;
  deliverables: ServiceDeliverable[];
  approachSteps: ServiceApproachStep[];
  gallery: [ServicePhotoItem, ServicePhotoItem, ServicePhotoItem];
  relatedProjects: ServiceRelatedProject[];
  faqs: ServiceFaqItem[];
  enquiryHeadline: string;
  enquiryDescription: string;
}

export type ProjectCategory =
  | "hydropower"
  | "dam-safety"
  | "water-supply"
  | "scada";

export type ProjectStatusTone = "success" | "primary" | "warning";

export interface PortfolioProject {
  slug: string;
  title: string;
  category: ProjectCategory;
  categoryLabel: string;
  statusLabel: string;
  statusTone: ProjectStatusTone;
  location: string;
  scope?: string;
  image: string;
  imageAlt: string;
  isFeatured?: boolean;
  colSpan: string;
}

export interface ProjectScopeGroup {
  eyebrow: string;
  title: string;
  items: string[];
}

export interface ProjectGalleryItem {
  image: string;
  alt: string;
  caption: string;
  colSpan: string;
}

export interface ProjectFullDetail {
  slug: string;
  title: string;
  categoryLabel: string;
  heroImage: string;
  heroImageAlt: string;
  overviewParagraphs: string[];
  location: string;
  client: string;
  capacity: string;
  year: string;
  statusLabel: string;
  statusTone: ProjectStatusTone;
  scopeGroups: ProjectScopeGroup[];
  gallery: ProjectGalleryItem[];
}

export type AlbumCategory = "Projects" | "Fieldwork" | "Training" | "Events";

export interface AlbumItem {
  slug: string;
  title: string;
  category: AlbumCategory;
  description?: string;
  location?: string;
  date: string;
  photoCount: number;
  coverImage: string;
  coverAlt: string;
  colSpan: string;
  imageHeightClass: string;
  objectPositionClass?: string;
  isFeatured?: boolean;
  isExtra?: boolean;
}

export interface VacancyItem {
  slug: string;
  title: string;
  department: string;
  location: string;
  jobType: string;
  openings: number;
  deadline: string;
  closingSoon?: boolean;
}

