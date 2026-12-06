import { useMemo, useState } from "react";
import { applicantSeed, driverSeed, orderSeed } from "../data/mockData";
import { dispatchOrders } from "../features/orders/dispatch";
import type {
  Applicant,
  ApplicantStatus,
  DeliveryOrder,
  Driver,
  OrderStatus,
  PageName,
} from "../types";

export function useAdminPanel() {
  const [initialState] = useState(() => dispatchOrders(orderSeed, driverSeed));
  const [page, setPage] = useState<PageName>("Обзор");
  const [applicants, setApplicants] = useState(applicantSeed);
  const [drivers, setDrivers] = useState(initialState.drivers);
  const [orders, setOrders] = useState(initialState.orders);
  const [query, setQuery] = useState("");
  const [applicantFilter, setApplicantFilter] = useState("Все заявки");
  const [orderFilter, setOrderFilter] = useState("Все заказы");
  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(
    null,
  );
  const [toast, setToast] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pendingApplicants = applicants.filter(
    (item) => item.status === "На рассмотрении",
  ).length;
  const visibleApplicants = useMemo(
    () =>
      applicants.filter(
        (item) =>
          (applicantFilter === "Все заявки" ||
            item.status === applicantFilter) &&
          `${item.name} ${item.phone} ${item.id}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [applicants, applicantFilter, query],
  );
  const visibleDrivers = drivers.filter((item) =>
    `${item.name} ${item.phone}`.toLowerCase().includes(query.toLowerCase()),
  );

  const activeOrders = orders.filter(
    (item) => item.status !== "Доставлен" && item.status !== "Отменён",
  );
  const completedOrders = orders.filter((item) => item.status === "Доставлен");
  const cancelledOrders = orders.filter((item) => item.status === "Отменён");
  const visibleOrders = orders.filter((order) => {
    const isActive = order.status !== "Доставлен" && order.status !== "Отменён";
    const matchesFilter =
      orderFilter === "Все заказы" ||
      (orderFilter === "Активные" && isActive) ||
      (orderFilter === "Завершённые" && order.status === "Доставлен") ||
      (orderFilter === "Отменённые" && order.status === "Отменён");
    const driver = drivers.find((item) => item.id === order.driverId);
    return (
      matchesFilter &&
      `${order.id} ${order.customer} ${order.address} ${driver?.name ?? ""}`
        .toLowerCase()
        .includes(query.toLowerCase())
    );
  });

  function notify(text: string) {
    setToast(text);
    window.setTimeout(() => setToast(""), 2800);
  }

  function changeOrderStatus(orderId: number, status: OrderStatus) {
    const nextOrders = orders.map((order) =>
      order.id === orderId ? { ...order, status } : order,
    );
    const result = dispatchOrders(nextOrders, drivers);
    setOrders(result.orders);
    setDrivers(result.drivers);
    notify(`Статус заказа №${orderId} обновлён.`);
  }

  function changeOrderDriver(orderId: number, value: string) {
    const driverId = value ? Number(value) : null;
    const nextOrders = orders.map((order) =>
      order.id === orderId ? { ...order, driverId } : order,
    );
    const result = dispatchOrders(nextOrders, drivers);
    setOrders(result.orders);
    setDrivers(result.drivers);
    notify(
      driverId === null
        ? "Назначение водителя снято."
        : "Водитель назначен на заказ.",
    );
  }

  function decideApplicant(applicant: Applicant, status: ApplicantStatus) {
    setApplicants((current) =>
      current.map((item) =>
        item.id === applicant.id ? { ...item, status } : item,
      ),
    );

    if (
      status === "Одобрена" &&
      !drivers.some((driver) => driver.name === applicant.name)
    ) {
      setDrivers((current) => [
        {
          id: 209 + current.length,
          name: applicant.name,
          initials: applicant.initials,
          phone: applicant.phone,
          status: "Свободен",
          active: true,
          orders: 0,
        },
        ...current,
      ]);
    }

    setSelectedApplicant(null);
    notify(
      status === "Одобрена"
        ? "Заявка одобрена. Водитель добавлен в список."
        : "Заявка отклонена.",
    );
  }

  function toggleDriver(driver: Driver) {
    setDrivers((current) =>
      current.map((item) =>
        item.id === driver.id
          ? {
              ...item,
              active: !item.active,
              status: item.active ? "Заблокирован" : "Свободен",
            }
          : item,
      ),
    );
    notify("Статус учётной записи обновлён.");
  }

  function navigate(nextPage: PageName) {
    setPage(nextPage);
    setMobileMenuOpen(false);
    setQuery("");
  }

  return {
    page,
    navigate,
    applicants,
    drivers,
    orders,
    query,
    setQuery,
    applicantFilter,
    setApplicantFilter,
    orderFilter,
    setOrderFilter,
    selectedApplicant,
    setSelectedApplicant,
    toast,
    setToast,
    mobileMenuOpen,
    setMobileMenuOpen,
    pendingApplicants,
    visibleApplicants,
    visibleDrivers,
    activeOrders,
    completedOrders,
    cancelledOrders,
    visibleOrders,
    notify,
    changeOrderStatus,
    changeOrderDriver,
    decideApplicant,
    toggleDriver,
  };
}
