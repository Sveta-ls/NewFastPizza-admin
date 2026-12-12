import { apiRequest } from "./client";
import type { PageResponse } from "./applications";
export type BackendDriver = {
  id: string; login: string; firstName: string; lastName: string; phone: string | null;
  status: "FREE" | "ON_ROUTE" | "AT_BRANCH"; statusLabel: string; blocked: boolean;
  completedDeliveries: number; online: boolean;
};
export function getDrivers(page = 0, size = 100) {
  return apiRequest<PageResponse<BackendDriver>>(`/admin/drivers?page=${page}&size=${size}`);
}
export function blockDriver(id: string) {
  return apiRequest<BackendDriver>(`/admin/drivers/${id}/block`, { method: "POST" });
}
export function unblockDriver(id: string) {
  return apiRequest<BackendDriver>(`/admin/drivers/${id}/unblock`, { method: "POST" });
}
