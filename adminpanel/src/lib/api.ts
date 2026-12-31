export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

const ACCESS_KEY = "hems_admin_access";
const REFRESH_KEY = "hems_admin_refresh";
const USER_KEY = "hems_admin_user";

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: "admin" | "editor" | "hr";
  is_superuser: boolean;
  created_at: string;
}

export interface OverviewEnquiry {
  id: number;
  name: string;
  email: string;
  subject: string;
  is_read: boolean;
  created_at: string;
}

export interface OverviewApplication {
  id: number;
  name: string;
  vacancy_title: string;
  status: string;
  applied_at: string;
}

export interface OverviewVacancy {
  id: number;
  title: string;
  slug: string;
  openings: number;
  applicant_count: number;
  deadline: string | null;
}

export interface AdminOverviewData {
  recent_enquiries: OverviewEnquiry[];
  recent_applications: OverviewApplication[];
  closing_vacancies: OverviewVacancy[];
}

export interface AdminService {
  id: number;
  title: string;
  slug: string;
  description: string;
  key_tasks: string[];
  image: string | null;
  sort_order: number;
  is_published: boolean;
}

export interface AdminPageSection {
  id: number;
  page: string;
  section_key: string;
  content: Record<string, string>;
  updated_at: string;
}

export interface AdminProject {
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
  is_published: boolean;
}

export interface AdminPhoto {
  id: number;
  album: number;
  image: string;
  caption: string;
  sort_order: number;
}

export type AlbumCategory = "projects" | "fieldwork" | "training" | "events";

export interface AdminAlbum {
  id: number;
  title: string;
  slug: string;
  category: AlbumCategory;
  description: string;
  location: string;
  event_date: string | null;
  cover_image: string | null;
  is_featured: boolean;
  is_published: boolean;
  photo_count: number;
  missing_captions_count: number;
  photos: AdminPhoto[];
}

export type VacancyStatus = "draft" | "open" | "closed";

export interface AdminVacancy {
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
  status: VacancyStatus;
  applicant_count: number;
  created_by_name: string;
  created_at: string;
}

export type ApplicationStatus =
  | "new"
  | "shortlisted"
  | "interview"
  | "rejected"
  | "hired";

export interface AdminApplication {
  id: number;
  vacancy: number | null;
  vacancy_title: string;
  name: string;
  email: string;
  phone: string;
  cover_letter: string;
  cv_filename: string;
  cv_size: number;
  status: ApplicationStatus;
  notes: string;
  applied_at: string;
}

export interface AdminEnquiry {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface AdminManagedUser {
  id: number;
  name: string;
  email: string;
  role: "admin" | "editor" | "hr";
  is_active: boolean;
  is_staff: boolean;
  is_superuser: boolean;
  created_at: string;
}

function getStorageForReading(): Storage | null {
  if (typeof window === "undefined") return null;
  if (window.localStorage.getItem(ACCESS_KEY)) return window.localStorage;
  if (window.sessionStorage.getItem(ACCESS_KEY)) return window.sessionStorage;
  return null;
}

export function getAccessToken(): string | null {
  return getStorageForReading()?.getItem(ACCESS_KEY) ?? null;
}

export function getRefreshToken(): string | null {
  return getStorageForReading()?.getItem(REFRESH_KEY) ?? null;
}

export function getStoredUser(): AdminUser | null {
  const raw = getStorageForReading()?.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AdminUser;
  } catch {
    return null;
  }
}

export function saveSession(
  access: string,
  refresh: string,
  user: AdminUser,
  remember: boolean
) {
  if (typeof window === "undefined") return;
  clearSession();
  const target = remember ? window.localStorage : window.sessionStorage;
  target.setItem(ACCESS_KEY, access);
  target.setItem(REFRESH_KEY, refresh);
  target.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  if (typeof window === "undefined") return;
  for (const storage of [window.localStorage, window.sessionStorage]) {
    storage.removeItem(ACCESS_KEY);
    storage.removeItem(REFRESH_KEY);
    storage.removeItem(USER_KEY);
  }
}

async function refreshAccessToken(): Promise<string | null> {
  const storage = getStorageForReading();
  const refresh = storage?.getItem(REFRESH_KEY);
  if (!storage || !refresh) return null;

  const response = await fetch(`${API_BASE_URL}/api/auth/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });

  if (!response.ok) {
    clearSession();
    return null;
  }

  const data = (await response.json()) as {
    access: string;
    refresh?: string;
  };
  storage.setItem(ACCESS_KEY, data.access);
  if (data.refresh) {
    storage.setItem(REFRESH_KEY, data.refresh);
  }
  return data.access;
}

export async function loginAdmin(
  email: string,
  password: string,
  remember: boolean
): Promise<AdminUser> {
  const response = await fetch(`${API_BASE_URL}/api/auth/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    let message = "Invalid email or password.";
    try {
      const data = (await response.json()) as { detail?: string };
      if (data.detail) message = data.detail;
    } catch {
      // Keep default error message
    }
    throw new Error(message);
  }

  const data = (await response.json()) as {
    access: string;
    refresh: string;
    user: AdminUser;
  };
  saveSession(data.access, data.refresh, data.user, remember);
  return data.user;
}

export async function apiFetch(
  path: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = getAccessToken();
  const headers = new Headers(options.headers);
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && getRefreshToken()) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      headers.set("Authorization", `Bearer ${newToken}`);
      response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers,
      });
    }
  }

  return response;
}

export async function fetchCurrentUser(): Promise<AdminUser | null> {
  if (!getAccessToken()) return null;
  const response = await apiFetch("/api/auth/me/");
  if (!response.ok) {
    clearSession();
    return null;
  }
  const user = (await response.json()) as AdminUser;
  getStorageForReading()?.setItem(USER_KEY, JSON.stringify(user));
  return user;
}

export async function fetchAdminOverview(): Promise<AdminOverviewData> {
  const response = await apiFetch("/api/admin/overview/");
  if (!response.ok) {
    throw new Error(`Failed to load overview (${response.status})`);
  }
  return (await response.json()) as AdminOverviewData;
}

export async function fetchServices(): Promise<AdminService[]> {
  const response = await apiFetch("/api/admin/services/");
  if (!response.ok) {
    throw new Error(`Failed to load services (${response.status})`);
  }
  return (await response.json()) as AdminService[];
}

export async function createService(formData: FormData): Promise<AdminService> {
  const response = await apiFetch("/api/admin/services/", {
    method: "POST",
    body: formData,
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Failed to create service (${response.status})`);
  }
  return (await response.json()) as AdminService;
}

export async function updateService(
  id: number,
  formData: FormData
): Promise<AdminService> {
  const response = await apiFetch(`/api/admin/services/${id}/`, {
    method: "PATCH",
    body: formData,
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Failed to update service (${response.status})`);
  }
  return (await response.json()) as AdminService;
}

export async function deleteService(id: number): Promise<void> {
  const response = await apiFetch(`/api/admin/services/${id}/`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error(`Failed to delete service (${response.status})`);
  }
}

export async function fetchPageSections(
  page?: string
): Promise<AdminPageSection[]> {
  const query = page ? `?page=${encodeURIComponent(page)}` : "";
  const response = await apiFetch(`/api/admin/page-sections/${query}`);
  if (!response.ok) {
    throw new Error(`Failed to load page sections (${response.status})`);
  }
  return (await response.json()) as AdminPageSection[];
}

export async function savePageSection(
  page: string,
  sectionKey: string,
  content: Record<string, string>
): Promise<AdminPageSection> {
  const response = await apiFetch(
    `/api/admin/page-sections/${encodeURIComponent(page)}/${encodeURIComponent(sectionKey)}/`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    }
  );
  if (!response.ok) {
    throw new Error(`Failed to save section (${response.status})`);
  }
  return (await response.json()) as AdminPageSection;
}

export async function fetchProjects(): Promise<AdminProject[]> {
  const response = await apiFetch("/api/admin/projects/");
  if (!response.ok) {
    throw new Error(`Failed to load projects (${response.status})`);
  }
  return (await response.json()) as AdminProject[];
}

export async function createProject(formData: FormData): Promise<AdminProject> {
  const response = await apiFetch("/api/admin/projects/", {
    method: "POST",
    body: formData,
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Failed to create project (${response.status})`);
  }
  return (await response.json()) as AdminProject;
}

export async function updateProject(
  id: number,
  formData: FormData
): Promise<AdminProject> {
  const response = await apiFetch(`/api/admin/projects/${id}/`, {
    method: "PATCH",
    body: formData,
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Failed to update project (${response.status})`);
  }
  return (await response.json()) as AdminProject;
}

export async function deleteProject(id: number): Promise<void> {
  const response = await apiFetch(`/api/admin/projects/${id}/`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error(`Failed to delete project (${response.status})`);
  }
}

export async function fetchAlbums(): Promise<AdminAlbum[]> {
  const response = await apiFetch("/api/admin/albums/");
  if (!response.ok) {
    throw new Error(`Failed to load albums (${response.status})`);
  }
  return (await response.json()) as AdminAlbum[];
}

export async function fetchAlbum(id: number): Promise<AdminAlbum> {
  const response = await apiFetch(`/api/admin/albums/${id}/`);
  if (!response.ok) {
    throw new Error(`Failed to load album (${response.status})`);
  }
  return (await response.json()) as AdminAlbum;
}

export async function createAlbum(
  payload: Partial<
    Pick<
      AdminAlbum,
      | "title"
      | "slug"
      | "category"
      | "description"
      | "location"
      | "event_date"
      | "is_featured"
      | "is_published"
    >
  >
): Promise<AdminAlbum> {
  const response = await apiFetch("/api/admin/albums/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Failed to create album (${response.status})`);
  }
  return (await response.json()) as AdminAlbum;
}

export async function updateAlbum(
  id: number,
  payload: Partial<
    Pick<
      AdminAlbum,
      | "title"
      | "slug"
      | "category"
      | "description"
      | "location"
      | "event_date"
      | "is_featured"
      | "is_published"
    >
  >
): Promise<AdminAlbum> {
  const response = await apiFetch(`/api/admin/albums/${id}/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Failed to update album (${response.status})`);
  }
  return (await response.json()) as AdminAlbum;
}

export async function deleteAlbum(id: number): Promise<void> {
  const response = await apiFetch(`/api/admin/albums/${id}/`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error(`Failed to delete album (${response.status})`);
  }
}

export async function uploadAlbumPhotos(
  albumId: number,
  files: File[]
): Promise<AdminPhoto[]> {
  const formData = new FormData();
  for (const file of files) {
    formData.append("images", file);
  }
  const response = await apiFetch(`/api/admin/albums/${albumId}/photos/`, {
    method: "POST",
    body: formData,
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Failed to upload photos (${response.status})`);
  }
  return (await response.json()) as AdminPhoto[];
}

export async function saveAlbumOrderAndCaptions(
  albumId: number,
  photos: { id: number; caption: string; sort_order: number }[]
): Promise<AdminAlbum> {
  const response = await apiFetch(
    `/api/admin/albums/${albumId}/photos/reorder/`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ photos }),
    }
  );
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Failed to save photos (${response.status})`);
  }
  return (await response.json()) as AdminAlbum;
}

export async function setAlbumCover(
  albumId: number,
  photoId: number
): Promise<AdminAlbum> {
  const response = await apiFetch(`/api/admin/albums/${albumId}/set-cover/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ photo_id: photoId }),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Failed to set cover (${response.status})`);
  }
  return (await response.json()) as AdminAlbum;
}

export async function deletePhoto(photoId: number): Promise<void> {
  const response = await apiFetch(`/api/admin/photos/${photoId}/`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error(`Failed to delete photo (${response.status})`);
  }
}

export type VacancyPayload = Partial<
  Pick<
    AdminVacancy,
    | "title"
    | "slug"
    | "department"
    | "location"
    | "job_type"
    | "openings"
    | "salary"
    | "overview"
    | "responsibilities"
    | "requirements"
    | "qualifications"
    | "benefits"
    | "deadline"
    | "status"
  >
>;

export async function fetchVacancies(): Promise<AdminVacancy[]> {
  const response = await apiFetch("/api/admin/vacancies/");
  if (!response.ok) {
    throw new Error(`Failed to load vacancies (${response.status})`);
  }
  return (await response.json()) as AdminVacancy[];
}

export async function fetchVacancy(id: number): Promise<AdminVacancy> {
  const response = await apiFetch(`/api/admin/vacancies/${id}/`);
  if (!response.ok) {
    throw new Error(`Failed to load vacancy (${response.status})`);
  }
  return (await response.json()) as AdminVacancy;
}

export async function createVacancy(
  payload: VacancyPayload
): Promise<AdminVacancy> {
  const response = await apiFetch("/api/admin/vacancies/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Failed to create vacancy (${response.status})`);
  }
  return (await response.json()) as AdminVacancy;
}

export async function updateVacancy(
  id: number,
  payload: VacancyPayload
): Promise<AdminVacancy> {
  const response = await apiFetch(`/api/admin/vacancies/${id}/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Failed to update vacancy (${response.status})`);
  }
  return (await response.json()) as AdminVacancy;
}

export async function deleteVacancy(id: number): Promise<void> {
  const response = await apiFetch(`/api/admin/vacancies/${id}/`, {
    method: "DELETE",
  });
  if (!response.ok) {
    let message = `Failed to delete vacancy (${response.status})`;
    try {
      const data = (await response.json()) as { detail?: string };
      if (data.detail) message = data.detail;
    } catch {
      // keep fallback
    }
    throw new Error(message);
  }
}

export async function fetchApplications(): Promise<AdminApplication[]> {
  const response = await apiFetch("/api/admin/applications/");
  if (!response.ok) {
    throw new Error(`Failed to load applications (${response.status})`);
  }
  return (await response.json()) as AdminApplication[];
}

export async function updateApplication(
  id: number,
  payload: { status?: ApplicationStatus; notes?: string }
): Promise<AdminApplication> {
  const response = await apiFetch(`/api/admin/applications/${id}/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(
      detail || `Failed to update application (${response.status})`
    );
  }
  return (await response.json()) as AdminApplication;
}

export async function deleteApplication(id: number): Promise<void> {
  const response = await apiFetch(`/api/admin/applications/${id}/`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error(`Failed to delete application (${response.status})`);
  }
}

export async function downloadApplicationCV(
  applicationId: number,
  fallbackFilename: string
): Promise<void> {
  const response = await apiFetch(
    `/api/admin/applications/${applicationId}/cv/`
  );
  if (!response.ok) {
    let message = `Failed to download CV (${response.status})`;
    try {
      const data = (await response.json()) as { detail?: string };
      if (data.detail) message = data.detail;
    } catch {
      // keep fallback
    }
    throw new Error(message);
  }

  const blob = await response.blob();
  const objectUrl = window.URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = fallbackFilename || `application-${applicationId}-cv`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.URL.revokeObjectURL(objectUrl);
}

export async function fetchEnquiries(): Promise<AdminEnquiry[]> {
  const response = await apiFetch("/api/admin/enquiries/");
  if (!response.ok) {
    throw new Error(`Failed to load enquiries (${response.status})`);
  }
  return (await response.json()) as AdminEnquiry[];
}

export async function updateEnquiry(
  id: number,
  payload: { is_read: boolean }
): Promise<AdminEnquiry> {
  const response = await apiFetch(`/api/admin/enquiries/${id}/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Failed to update enquiry (${response.status})`);
  }
  return (await response.json()) as AdminEnquiry;
}

export async function deleteEnquiry(id: number): Promise<void> {
  const response = await apiFetch(`/api/admin/enquiries/${id}/`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error(`Failed to delete enquiry (${response.status})`);
  }
}

export async function fetchUsers(): Promise<AdminManagedUser[]> {
  const response = await apiFetch("/api/admin/users/");
  if (!response.ok) {
    let message = `Failed to load users (${response.status})`;
    try {
      const data = (await response.json()) as { detail?: string };
      if (data.detail) message = data.detail;
    } catch {
      // keep fallback
    }
    throw new Error(message);
  }
  return (await response.json()) as AdminManagedUser[];
}

export async function createUser(payload: {
  name: string;
  email: string;
  role: "admin" | "editor" | "hr";
  password: string;
}): Promise<AdminManagedUser> {
  const response = await apiFetch("/api/admin/users/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Failed to create user (${response.status})`);
  }
  return (await response.json()) as AdminManagedUser;
}

export async function updateUser(
  id: number,
  payload: Partial<{
    name: string;
    role: "admin" | "editor" | "hr";
    is_active: boolean;
    password: string;
  }>
): Promise<AdminManagedUser> {
  const response = await apiFetch(`/api/admin/users/${id}/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Failed to update user (${response.status})`);
  }
  return (await response.json()) as AdminManagedUser;
}

export async function deleteUser(id: number): Promise<void> {
  const response = await apiFetch(`/api/admin/users/${id}/`, {
    method: "DELETE",
  });
  if (!response.ok) {
    let message = `Failed to delete user (${response.status})`;
    try {
      const data = (await response.json()) as { detail?: string };
      if (data.detail) message = data.detail;
    } catch {
      // keep fallback
    }
    throw new Error(message);
  }
}

export async function fetchSettings(): Promise<Record<string, string>> {
  const response = await apiFetch("/api/admin/settings/");
  if (!response.ok) {
    throw new Error(`Failed to load settings (${response.status})`);
  }
  return (await response.json()) as Record<string, string>;
}

export async function saveSettings(
  payload: Record<string, string>
): Promise<Record<string, string>> {
  const response = await apiFetch("/api/admin/settings/", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(`Failed to save settings (${response.status})`);
  }
  return (await response.json()) as Record<string, string>;
}

export async function changePassword(
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const response = await apiFetch("/api/auth/change-password/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      current_password: currentPassword,
      new_password: newPassword,
    }),
  });
  if (!response.ok) {
    let message = `Failed to update password (${response.status})`;
    try {
      const data = (await response.json()) as { detail?: string };
      if (data.detail) message = data.detail;
    } catch {
      // keep fallback
    }
    throw new Error(message);
  }
}

export async function uploadPageImage(file: File): Promise<{
  url: string;
  absolute_url: string;
}> {
  const formData = new FormData();
  formData.append("image", file);
  const response = await apiFetch("/api/admin/upload-image/", {
    method: "POST",
    body: formData,
  });
  if (!response.ok) {
    let message = `Failed to upload image (${response.status})`;
    try {
      const data = (await response.json()) as { detail?: string };
      if (data.detail) message = data.detail;
    } catch {
      // keep fallback
    }
    throw new Error(message);
  }
  return (await response.json()) as { url: string; absolute_url: string };
}

export async function uploadBrandLogo(file: File): Promise<{
  url: string;
  absolute_url: string;
}> {
  const formData = new FormData();
  formData.append("logo", file);
  const response = await apiFetch("/api/admin/settings/logo/", {
    method: "POST",
    body: formData,
  });
  if (!response.ok) {
    let message = `Failed to upload logo (${response.status})`;
    try {
      const data = (await response.json()) as { detail?: string };
      if (data.detail) message = data.detail;
    } catch {
      // keep fallback
    }
    throw new Error(message);
  }
  return (await response.json()) as { url: string; absolute_url: string };
}

export interface AdminTeamMember {
  id: number;
  name: string;
  position: string;
  photo: string | null;
  sort_order: number;
}

export async function fetchTeamMembers(): Promise<AdminTeamMember[]> {
  const response = await apiFetch("/api/admin/team/");
  if (!response.ok) {
    throw new Error(`Failed to load team members (${response.status})`);
  }
  return (await response.json()) as AdminTeamMember[];
}

export async function createTeamMember(
  formData: FormData
): Promise<AdminTeamMember> {
  const response = await apiFetch("/api/admin/team/", {
    method: "POST",
    body: formData,
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Failed to create team member (${response.status})`);
  }
  return (await response.json()) as AdminTeamMember;
}

export async function updateTeamMember(
  id: number,
  formData: FormData
): Promise<AdminTeamMember> {
  const response = await apiFetch(`/api/admin/team/${id}/`, {
    method: "PATCH",
    body: formData,
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Failed to update team member (${response.status})`);
  }
  return (await response.json()) as AdminTeamMember;
}

export async function deleteTeamMember(id: number): Promise<void> {
  const response = await apiFetch(`/api/admin/team/${id}/`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error(`Failed to delete team member (${response.status})`);
  }
}
