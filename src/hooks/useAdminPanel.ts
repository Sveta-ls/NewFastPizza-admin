import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  approveApplication, getAllApplications, rejectApplication, updateApplicationChecks, type BackendApplication,
} from "../api/applications";
import { blockDriver, getDrivers, unblockDriver, type BackendDriver } from "../api/drivers";
import {
  assignOrderDriver, changeOrderStatus as patchOrderStatus, getDashboard, getOrders,
  type BackendAdminOrder, type Dashboard,
} from "../api/orders";
import { errorMessage } from "../api/client";
import type {
  Applicant, ApplicantStatus, CheckName, CheckStatus, DeliveryOrder, Driver, OrderStatus, OrderStatusCode, PageName,
} from "../types";

/** Как часто перечитывать данные: так видно автоназначение водителя и смену статусов без кнопки «Обновить». */
const REFRESH_INTERVAL_MS = 5_000;

const NO_DATA = "Не указано";
const applicantStatus = (status: BackendApplication["status"]): ApplicantStatus =>
  status === "APPROVED" ? "Одобрена" : status === "REJECTED" ? "Отклонена" : "На рассмотрении";
const formatDate = (iso: string) => new Date(iso).toLocaleString("ru-RU");
const formatDay = (iso: string) => new Date(iso + "T00:00:00").toLocaleDateString("ru-RU");

const mapApplicant = (a: BackendApplication): Applicant => ({
  id: a.id, name: [a.firstName, a.lastName].filter(Boolean).join(" ") || a.login,
  initials: `${a.firstName?.[0] ?? ""}${a.lastName?.[0] ?? ""}`.toUpperCase() || "В",
  login: a.login, phone: a.phone || NO_DATA, city: a.city || NO_DATA,
  date: formatDate(a.createdAt),
  experience: a.experience || NO_DATA, status: applicantStatus(a.status),
  about: [a.about || "Кандидат ничего не написал о себе.", a.rejectionReason && `Причина отказа: ${a.rejectionReason}`]
    .filter(Boolean).join("\n"),
  licenseCategory: a.licenseCategory || NO_DATA,
  licenseValidUntil: a.licenseValidUntil ? formatDay(a.licenseValidUntil) : NO_DATA,
  vehicle: a.vehicle || NO_DATA, schedule: a.schedule || NO_DATA,
  dataConsent: a.dataConsentAt ? `Получено ${formatDate(a.dataConsentAt)}` : "Не получено",
  documentsCheck: a.documentsCheck, medicalCheck: a.medicalCheck, skillsCheck: a.skillsCheck,
});
const mapDriver = (d: BackendDriver): Driver => ({
  id: d.id, name: [d.firstName, d.lastName].filter(Boolean).join(" ") || d.login,
  initials: `${d.firstName?.[0] ?? ""}${d.lastName?.[0] ?? ""}`.toUpperCase() || "В",
  login: d.login, phone: d.phone || "—", statusCode: d.status,
  status: d.blocked ? "Заблокирован" : d.statusLabel.charAt(0).toUpperCase() + d.statusLabel.slice(1),
  active: !d.blocked, online: d.online, orders: d.completedDeliveries,
});

export const orderStatusLabel: Record<OrderStatusCode, OrderStatus> = {
  CREATED: "Принят", ASSIGNED: "Назначен водитель", PREPARING: "Готовится",
  ON_THE_WAY: "В пути", DELIVERED: "Доставлен", CANCELLED: "Отменён",
};
const mapOrder = (o: BackendAdminOrder): DeliveryOrder => ({
  id: o.id, number: o.id.slice(0, 8).toUpperCase(), customer: o.phone,
  address: o.addressText || (o.latitude != null && o.longitude != null
    ? `Точка ${o.latitude.toFixed(5)}, ${o.longitude.toFixed(5)}` : "Адрес не указан"),
  createdAt: formatDate(o.createdAt), status: orderStatusLabel[o.status], statusCode: o.status,
  driverId: o.driverId, total: Number(o.total), etaMinutes: o.etaMinutes,
});
const isClosed = (o: DeliveryOrder) => o.statusCode === "DELIVERED" || o.statusCode === "CANCELLED";

export function useAdminPanel() {
  const [page, setPage] = useState<PageName>("Обзор");
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [orders, setOrders] = useState<DeliveryOrder[]>([]);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [query, setQuery] = useState("");
  const [applicantFilter, setApplicantFilter] = useState("Все заявки");
  const [orderFilter, setOrderFilter] = useState("Все заказы");
  const [selectedApplicantId, setSelectedApplicantId] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [applicantsLoaded, setApplicantsLoaded] = useState(false);
  const [driversLoaded, setDriversLoaded] = useState(false);
  const [ordersLoaded, setOrdersLoaded] = useState(false);
  const busy = useRef(false);

  const loadApplicants = useCallback(async () => {
    setApplicants((await getAllApplications()).map(mapApplicant));
    setApplicantsLoaded(true);
  }, []);
  const loadDrivers = useCallback(async () => {
    setDrivers((await getDrivers()).content.map(mapDriver));
    setDriversLoaded(true);
  }, []);
  const loadOrders = useCallback(async () => {
    const [list, stats] = await Promise.all([getOrders(), getDashboard()]);
    setOrders(list.content.map(mapOrder));
    setDashboard(stats);
    setOrdersLoaded(true);
  }, []);

  /** silent — фоновое обновление: без индикатора загрузки. */
  const reload = useCallback(async (silent = false) => {
    if (busy.current) return;
    busy.current = true;
    if (!silent) setLoading(true);
    const results = await Promise.allSettled([loadApplicants(), loadDrivers(), loadOrders()]);
    const failed = results.filter((r) => r.status === "rejected") as PromiseRejectedResult[];
    setError(failed.length ? [...new Set(failed.map((r) => errorMessage(r.reason)))].join(" ") : "");
    if (!silent) setLoading(false);
    busy.current = false;
  }, [loadApplicants, loadDrivers, loadOrders]);
  useEffect(() => {
    void reload();
    const timer = window.setInterval(() => { if (!document.hidden) void reload(true); }, REFRESH_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [reload]);

  const selectedApplicant = applicants.find((a) => a.id === selectedApplicantId) ?? null;
  const setSelectedApplicant = (a: Applicant | null) => setSelectedApplicantId(a?.id ?? null);

  const pendingApplicants = applicants.filter((a) => a.status === "На рассмотрении").length;
  const q = query.toLowerCase();
  const visibleApplicants = useMemo(() => applicants.filter((item) =>
    (applicantFilter === "Все заявки" || item.status === applicantFilter) &&
    `${item.name} ${item.phone} ${item.login} ${item.id}`.toLowerCase().includes(q)), [applicants, applicantFilter, q]);
  const visibleDrivers = drivers.filter((item) => `${item.name} ${item.phone} ${item.login}`.toLowerCase().includes(q));
  const activeOrders = orders.filter((o) => !isClosed(o));
  const completedOrders = orders.filter((o) => o.statusCode === "DELIVERED");
  const cancelledOrders = orders.filter((o) => o.statusCode === "CANCELLED");
  const visibleOrders = orders.filter((order) => {
    const matches = orderFilter === "Все заказы" || (orderFilter === "Активные" && !isClosed(order)) ||
      (orderFilter === "Завершённые" && order.statusCode === "DELIVERED") ||
      (orderFilter === "Отменённые" && order.statusCode === "CANCELLED");
    const driver = drivers.find((d) => d.id === order.driverId);
    return matches && `${order.number} ${order.id} ${order.customer} ${order.address} ${driver?.name ?? ""}`
      .toLowerCase().includes(q);
  });

  function notify(message: string) { setToast(message); window.setTimeout(() => setToast(""), 3000); }
  async function act(action: () => Promise<unknown>, done: string, after: () => Promise<void>) {
    try {
      await action();
      await after();
      setError("");
      notify(done);
    } catch (e) { setError(errorMessage(e)); }
  }
  async function decideApplicant(applicant: Applicant, status: ApplicantStatus) {
    await act(
      () => status === "Одобрена" ? approveApplication(applicant.id) : rejectApplication(applicant.id),
      status === "Одобрена" ? "Заявка одобрена." : "Заявка отклонена.",
      async () => { setSelectedApplicantId(null); await Promise.all([loadApplicants(), loadDrivers()]); },
    );
  }
  async function changeApplicantCheck(applicant: Applicant, check: CheckName, value: CheckStatus) {
    await act(() => updateApplicationChecks(applicant.id, { [check]: value }), "Проверка сохранена.", loadApplicants);
  }
  async function toggleDriver(driver: Driver) {
    await act(() => driver.active ? blockDriver(driver.id) : unblockDriver(driver.id),
      "Доступ водителя обновлён.", loadDrivers);
  }
  function navigate(next: PageName) { setPage(next); setMobileMenuOpen(false); setQuery(""); }
  async function changeOrderStatus(order: DeliveryOrder, status: "CANCELLED" | "DELIVERED") {
    const label = status === "CANCELLED" ? "отменить" : "отметить доставленным";
    if (!window.confirm(`Заказ №${order.number}: ${label}?`)) return;
    await act(() => patchOrderStatus(order.id, status, "Изменено администратором"),
      status === "CANCELLED" ? "Заказ отменён." : "Заказ отмечен доставленным.",
      async () => { await Promise.all([loadOrders(), loadDrivers()]); });
  }
  async function changeOrderDriver(order: DeliveryOrder, driverId: string) {
    if (!driverId) return;
    await act(() => assignOrderDriver(order.id, driverId),
      "Водитель назначен. Ему нужно принять заказ в приложении.",
      async () => { await Promise.all([loadOrders(), loadDrivers()]); });
  }

  return {
    page, navigate, applicants, drivers, orders, dashboard, query, setQuery, applicantFilter, setApplicantFilter,
    orderFilter, setOrderFilter, selectedApplicant, setSelectedApplicant, toast, setToast,
    mobileMenuOpen, setMobileMenuOpen, pendingApplicants, visibleApplicants, visibleDrivers,
    activeOrders, completedOrders, cancelledOrders, visibleOrders, notify, changeOrderStatus,
    changeOrderDriver, decideApplicant, changeApplicantCheck, toggleDriver, loading, error, setError, reload,
    applicantsLoaded, driversLoaded, ordersLoaded,
  };
}
