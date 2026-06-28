import type { Asset, AuthResponse, Complaint, Dashboard, DocumentRecord, Inspection, Prediction, RouteAdvisory, RoutePoint, WorkOrder } from "../types/api";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080/api/v1";

export function getAuth(): AuthResponse | null {
  const raw = localStorage.getItem("pap.auth");
  return raw ? JSON.parse(raw) as AuthResponse : null;
}

export function setAuth(auth: AuthResponse) {
  localStorage.setItem("pap.auth", JSON.stringify(auth));
  if (auth.preferredLanguage) localStorage.setItem("pap.language", auth.preferredLanguage);
}

export function clearAuth() {
  localStorage.removeItem("pap.auth");
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const auth = getAuth();
  const headers = new Headers(init.headers);
  if (!(init.body instanceof FormData)) headers.set("Content-Type", "application/json");
  if (auth?.accessToken) headers.set("Authorization", `Bearer ${auth.accessToken}`);
  const response = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (response.status === 401 || response.status === 403) {
    clearAuth();
    if (window.location.pathname !== "/login") window.location.assign("/login");
    throw new Error("Session expired. Please sign in again.");
  }
  if (!response.ok) throw new Error((await response.text()) || response.statusText);
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const api = {
  login: (email: string, password: string) => request<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  register: (email: string, password: string, fullName: string) => request<AuthResponse>("/auth/register", { method: "POST", body: JSON.stringify({ email, password, fullName, role: "CITIZEN" }) }),
  dashboard: () => request<Dashboard>("/dashboards/executive"),
  assets: () => request<Asset[]>("/assets"),
  asset: (payload: Partial<Asset>) => request<Asset>("/assets", { method: "POST", body: JSON.stringify(payload) }),
  updateAsset: (id: string, payload: Partial<Asset>) => request<Asset>(`/assets/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteAsset: (id: string) => request<void>(`/assets/${id}`, { method: "DELETE" }),
  near: (lat: number, lon: number, meters = 5000) => request<Asset[]>(`/assets/near?lat=${lat}&lon=${lon}&meters=${meters}`),
  complaints: () => request<Complaint[]>("/complaints"),
  complaint: (payload: { assetId: string; citizenName: string; description: string }) => request<Complaint>("/complaints", { method: "POST", body: JSON.stringify(payload) }),
  citizenComplaint: (payload: { assetId: string; citizenName: string; description: string }) => request<Complaint>("/citizen/complaints", { method: "POST", body: JSON.stringify(payload) }),
  inspections: () => request<Inspection[]>("/inspections"),
  inspection: (payload: { assetId: string; inspectedOn: string; conditionScore: number; notes: string }) => request<Inspection>("/inspections", { method: "POST", body: JSON.stringify(payload) }),
  workOrders: () => request<WorkOrder[]>("/maintenance"),
  workOrder: (payload: { assetId: string; contractorName: string; scheduledDate: string; budgetAmount: number }) => request<WorkOrder>("/maintenance", { method: "POST", body: JSON.stringify(payload) }),
  documents: () => request<DocumentRecord[]>("/documents"),
  upload: (assetId: string, file: File) => {
    const body = new FormData();
    body.set("file", file);
    return request<DocumentRecord>(`/documents/asset/${assetId}`, { method: "POST", body });
  },
  documentUrl: (id: string) => request<{ url: string }>(`/documents/${id}/url`),
  predict: (type: string, assetId: string) => request<Prediction>(`/ai/${type}/${assetId}`, { method: "POST" }),
  routeAdvisory: (payload: { source: string; destination: string; route: RoutePoint[]; distanceKm: number; durationMinutes: number; language: string }) => request<RouteAdvisory>("/routes/advisory", { method: "POST", body: JSON.stringify(payload) }),
  updateLanguage: (language: string) => request<{ language: string }>("/users/me/language", { method: "PATCH", body: JSON.stringify({ language }) }),
  audit: () => request<unknown[]>("/audit")
};
