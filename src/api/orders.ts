import { apiRequest } from "./client";
import type { PageResponse } from "./applications";
import type { OrderStatusCode } from "../types";

export type BackendOrderItem = { menuItemId: number; name: string; unitPrice: number; quantity: number; lineTotal: number };
export type BackendAdminOrder = {
  id: string; customerId: string; phone: string; addressText: string | null;
  latitude: number | null; longitude: number | null;
  status: OrderStatusCode; statusLabel: string; total: number;
  driverId: string | null; etaMinutes: number | null;
  createdAt: string; updatedAt: string; items: BackendOrderItem[];
};
export type OrderStats = { total: number; active: number; delivered: number; cancelled: number };
export type Dashboard = {
  orders: OrderStats;
  drivers: { total: number; blocked: number; free: number; onRoute: number; atBranch: number };
  pendingApplications: number;
};

/** Последние заказы, новые сверху (cart-service отдаёт не больше 100 за запрос). */
export function getOrders(page = 0, size = 100) {
  return apiRequest<PageResponse<BackendAdminOrder>>(`/admin/orders?page=${page}&size=${size}`);
}
/** Ручная смена статуса: бэкенд разрешает только CANCELLED и DELIVERED (из ON_THE_WAY). */
export function changeOrderStatus(id: string, status: "CANCELLED" | "DELIVERED", comment?: string) {
  return apiRequest<BackendAdminOrder>(`/admin/orders/${id}/status`, {
    method: "PATCH", body: JSON.stringify({ status, comment }),
  });
}
/** Назначить или заменить курьера, пока водитель не принял заказ. */
export function assignOrderDriver(id: string, driverId: string) {
  return apiRequest<unknown>(`/admin/orders/${id}/assign`, {
    method: "POST", body: JSON.stringify({ driverId }),
  });
}
export function getDashboard() { return apiRequest<Dashboard>("/admin/dashboard"); }
