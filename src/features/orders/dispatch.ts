import type { DeliveryOrder, Driver } from "../../types";

type DispatchResult = { orders: DeliveryOrder[]; drivers: Driver[] };

const isClosed = (order: DeliveryOrder) =>
  order.status === "Доставлен" || order.status === "Отменён";

const driverStatusFor = (order: DeliveryOrder) =>
  order.status === "В пути" || order.status === "Передан курьеру"
    ? "На доставке"
    : "Назначен на заказ";

/**
 * Rebuilds driver availability from current active orders and assigns
 * unassigned orders to the first eligible free driver.
 * This is demo/client-side logic; production dispatch belongs on the backend.
 */
export function dispatchOrders(
  orders: DeliveryOrder[],
  drivers: Driver[],
): DispatchResult {
  const nextOrders = orders.map((order) => ({ ...order }));
  const nextDrivers = drivers.map((driver) => ({ ...driver }));

  // Reset only transient working statuses; preserve blocked/offline accounts.
  nextDrivers.forEach((driver) => {
    if (driver.active && (driver.status === "Назначен на заказ" || driver.status === "На доставке")) {
      driver.status = "Свободен";
    }
  });

  // Keep existing assignments and reserve their drivers first.
  nextOrders.forEach((order) => {
    if (isClosed(order) || order.driverId === null) return;
    const driver = nextDrivers.find((item) => item.id === order.driverId);
    if (driver && driver.active) driver.status = driverStatusFor(order);
  });

  // Assign oldest unassigned active orders to free drivers.
  nextOrders
    .filter((order) => !isClosed(order) && order.driverId === null)
    .forEach((order) => {
      const freeDriver = nextDrivers.find(
        (driver) => driver.active && driver.status === "Свободен",
      );
      if (!freeDriver) return;
      order.driverId = freeDriver.id;
      freeDriver.status = driverStatusFor(order);
    });

  return { orders: nextOrders, drivers: nextDrivers };
}
