import { apiRequest } from "./client";
export type BackendApplication = {
  id: string; lastName: string; firstName: string; login: string;
  status: "PENDING" | "APPROVED" | "REJECTED"; rejectionReason: string | null;
  createdAt: string; reviewedAt: string | null;
};
export type PageResponse<T> = {
  content: T[]; page: number; size: number; totalElements: number; totalPages: number;
};
export function getApplications(page = 0, size = 100) {
  return apiRequest<PageResponse<BackendApplication>>(`/admin/driver-applications?page=${page}&size=${size}`);
}
export function approveApplication(id: string) {
  return apiRequest<unknown>(`/admin/driver-applications/${id}/approve`, { method: "POST" });
}
export function rejectApplication(id: string, reason?: string) {
  return apiRequest<BackendApplication>(`/admin/driver-applications/${id}/reject`, {
    method: "POST", body: JSON.stringify(reason ? { reason } : {}),
  });
}
