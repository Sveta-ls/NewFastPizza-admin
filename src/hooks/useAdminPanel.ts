import { useCallback, useEffect, useMemo, useState } from "react";
import { applicantSeed, orderSeed } from "../data/mockData";
import { approveApplication, getApplications, rejectApplication, type BackendApplication } from "../api/applications";
import { blockDriver, getDrivers, unblockDriver, type BackendDriver } from "../api/drivers";
import { errorMessage } from "../api/client";
import type { Applicant, ApplicantStatus, DeliveryOrder, Driver, OrderStatus, PageName } from "../types";

const applicantStatus = (status: BackendApplication["status"]): ApplicantStatus =>
  status === "APPROVED" ? "Одобрена" : status === "REJECTED" ? "Отклонена" : "На рассмотрении";
const mapApplicant = (a: BackendApplication): Applicant => ({
  id: a.id, name: [a.firstName, a.lastName].filter(Boolean).join(" ") || a.login,
  initials: `${a.firstName?.[0] ?? ""}${a.lastName?.[0] ?? ""}`.toUpperCase() || "В",
  phone: a.login, date: new Date(a.createdAt).toLocaleString("ru-RU"),
  experience: "Нет данных в API", status: applicantStatus(a.status),
  about: a.rejectionReason ? `Причина отказа: ${a.rejectionReason}` : "Дополнительная информация о кандидате пока не передаётся бэкендом.",
  licenseCategory: "Нет данных в API", licenseValidUntil: "Нет данных в API",
  vehicle: "Нет данных в API", schedule: "Нет данных в API",
  medicalCheck: "Нет данных в API", documents: "Нет данных в API",
  dataConsent: "Нет данных в API", assessment: "Нет данных в API",
});
const mapDriver = (d: BackendDriver): Driver => ({
  id: d.id, name: [d.firstName, d.lastName].filter(Boolean).join(" ") || d.login,
  initials: `${d.firstName?.[0] ?? ""}${d.lastName?.[0] ?? ""}`.toUpperCase() || "В",
  phone: d.login, status: d.blocked ? "Заблокирован" : d.statusLabel,
  active: !d.blocked, orders: 0,
});

export function useAdminPanel() {
  const [page, setPage] = useState<PageName>("Обзор");
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  // Orders and dashboard remain demo-only until admin order/statistics endpoints exist.
  const [orders] = useState<DeliveryOrder[]>(orderSeed);
  const [query, setQuery] = useState("");
  const [applicantFilter, setApplicantFilter] = useState("Все заявки");
  const [orderFilter, setOrderFilter] = useState("Все заказы");
  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(null);
  const [toast, setToast] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [applicantsLoaded, setApplicantsLoaded] = useState(false);
  const [driversLoaded, setDriversLoaded] = useState(false);

  const loadApplicants = useCallback(async () => {
    const result = await getApplications();
    setApplicants(result.content.map(mapApplicant));
    setApplicantsLoaded(true);
  }, []);
  const loadDrivers = useCallback(async () => {
    const result = await getDrivers();
    setDrivers(result.content.map(mapDriver));
    setDriversLoaded(true);
  }, []);

  const reload = useCallback(async () => {
    setLoading(true); setError("");
    const results = await Promise.allSettled([loadApplicants(), loadDrivers()]);
    const failed = results.filter((r) => r.status === "rejected") as PromiseRejectedResult[];
    if (failed.length) setError(failed.map((r) => errorMessage(r.reason)).join(" "));
    setLoading(false);
  }, [loadApplicants, loadDrivers]);
  useEffect(() => { void reload(); }, [reload]);

  const pendingApplicants = applicants.filter((a) => a.status === "На рассмотрении").length;
  const visibleApplicants = useMemo(() => applicants.filter((item) =>
    (applicantFilter === "Все заявки" || item.status === applicantFilter) &&
    `${item.name} ${item.phone} ${item.id}`.toLowerCase().includes(query.toLowerCase())), [applicants, applicantFilter, query]);
  const visibleDrivers = drivers.filter((item) => `${item.name} ${item.phone}`.toLowerCase().includes(query.toLowerCase()));
  const activeOrders = orders.filter((o) => o.status !== "Доставлен" && o.status !== "Отменён");
  const completedOrders = orders.filter((o) => o.status === "Доставлен");
  const cancelledOrders = orders.filter((o) => o.status === "Отменён");
  const visibleOrders = orders.filter((order) => {
    const active = order.status !== "Доставлен" && order.status !== "Отменён";
    const matches = orderFilter === "Все заказы" || (orderFilter === "Активные" && active) ||
      (orderFilter === "Завершённые" && order.status === "Доставлен") ||
      (orderFilter === "Отменённые" && order.status === "Отменён");
    return matches && `${order.id} ${order.customer} ${order.address}`.toLowerCase().includes(query.toLowerCase());
  });

  function notify(message: string) { setToast(message); window.setTimeout(() => setToast(""), 3000); }
  async function decideApplicant(applicant: Applicant, status: ApplicantStatus) {
    try {
      if (status === "Одобрена") await approveApplication(applicant.id);
      else await rejectApplication(applicant.id);
      setSelectedApplicant(null); await loadApplicants();
      if (status === "Одобрена") await loadDrivers();
      notify(status === "Одобрена" ? "Заявка одобрена." : "Заявка отклонена.");
    } catch (e) { setError(errorMessage(e)); }
  }
  async function toggleDriver(driver: Driver) {
    try {
      if (driver.active) await blockDriver(driver.id); else await unblockDriver(driver.id);
      await loadDrivers(); notify("Доступ водителя обновлён.");
    } catch (e) { setError(errorMessage(e)); }
  }
  function navigate(next: PageName) { setPage(next); setMobileMenuOpen(false); setQuery(""); }
  // These handlers intentionally do not mutate demo data as if the server had saved it.
  function changeOrderStatus(_id: string, _status: OrderStatus) { notify("Изменение заказов пока не подключено к API."); }
  function changeOrderDriver(_id: string, _value: string) { notify("Назначение водителей появится после реализации API заказов."); }

  return {
    page, navigate, applicants, drivers, orders, query, setQuery, applicantFilter, setApplicantFilter,
    orderFilter, setOrderFilter, selectedApplicant, setSelectedApplicant, toast, setToast,
    mobileMenuOpen, setMobileMenuOpen, pendingApplicants, visibleApplicants, visibleDrivers,
    activeOrders, completedOrders, cancelledOrders, visibleOrders, notify, changeOrderStatus,
    changeOrderDriver, decideApplicant, toggleDriver, loading, error, setError, reload,
    applicantsLoaded, driversLoaded,
  };
}
