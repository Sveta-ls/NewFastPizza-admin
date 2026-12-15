import { apiRequest } from "./client";
import type { CheckName, CheckStatus } from "../types";

export type ApplicationStatus = "PENDING" | "APPROVED" | "REJECTED";

export type BackendApplication = {
  id: string; lastName: string; firstName: string; login: string; phone: string | null;
  city: string | null; experience: string | null; licenseCategory: string | null;
  licenseValidUntil: string | null; vehicle: string | null; schedule: string | null; about: string | null;
  dataConsentAt: string | null;
  documentsCheck: CheckStatus; medicalCheck: CheckStatus; skillsCheck: CheckStatus;
  status: ApplicationStatus; rejectionReason: string | null;
  createdAt: string; reviewedAt: string | null;
};
export type PageResponse<T> = {
  content: T[]; page: number; size: number; totalElements: number; totalPages: number;
};

/** Бэкенд без параметра status отдаёт только PENDING, поэтому статус передаётся явно. */
export function getApplications(status: ApplicationStatus, page = 0, size = 100) {
  return apiRequest<PageResponse<BackendApplication>>(`/admin/driver-applications?status=${status}&page=${page}&size=${size}`);
}
/** Все заявки: на рассмотрении, одобренные и отклонённые. */
export async function getAllApplications() {
  const pages = await Promise.all((["PENDING", "APPROVED", "REJECTED"] as const).map((s) => getApplications(s)));
  return pages.flatMap((p) => p.content)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
export function approveApplication(id: string) {
  return apiRequest<unknown>(`/admin/driver-applications/${id}/approve`, { method: "POST" });
}
export function rejectApplication(id: string, reason?: string) {
  return apiRequest<BackendApplication>(`/admin/driver-applications/${id}/reject`, {
    method: "POST", body: JSON.stringify(reason ? { reason } : {}),
  });
}
/** Отметка проверок перед допуском; можно передать только изменившиеся поля. */
export function updateApplicationChecks(id: string, checks: Partial<Record<CheckName, CheckStatus>>) {
  return apiRequest<BackendApplication>(`/admin/driver-applications/${id}/checks`, {
    method: "PATCH", body: JSON.stringify(checks),
  });
}
