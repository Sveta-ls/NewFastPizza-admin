import { MapPin, Search, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { orderStatuses } from "../../data/mockData";
import type { DeliveryOrder, Driver, OrderStatus } from "../../types";
import { OrderBadge } from "../../components/common/UI";

export function OrdersPage({
  items,
  allCount,
  activeCount,
  completedCount,
  drivers,
  query,
  onQueryChange,
  filter,
  onFilterChange,
  onStatusChange,
  onDriverChange,
}: {
  items: DeliveryOrder[];
  allCount: number;
  activeCount: number;
  completedCount: number;
  drivers: Driver[];
  query: string;
  onQueryChange: (value: string) => void;
  filter: string;
  onFilterChange: (value: string) => void;
  onStatusChange: (id: number, status: OrderStatus) => void;
  onDriverChange: (id: number, value: string) => void;
}) {
  return (
    <section className="panel listing orders-panel">
      <div className="panelhead listhead">
        <div>
          <h2>Все заказы</h2>
          <p>
            Всего: {allCount} · В работе: {activeCount} · Завершено:{" "}
            {completedCount}
          </p>
        </div>
        <div className="tools orders-tools">
          <div className="search">
            <Search size={16} />
            <input
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Поиск по заказу, адресу или водителю"
            />
          </div>
          <div className="filter">
            <SlidersHorizontal size={15} />
            <select
              value={filter}
              onChange={(e) => onFilterChange(e.target.value)}
            >
              <option>Все заказы</option>
              <option>Активные</option>
              <option>Завершённые</option>
              <option>Отменённые</option>
            </select>
          </div>
        </div>
      </div>
      <div className="scroll">
        <table className="orders-table">
          <thead>
            <tr>
              <th>ЗАКАЗ</th>
              <th>КЛИЕНТ И АДРЕС</th>
              <th>ВРЕМЯ</th>
              <th>СТАТУС</th>
              <th>НАЗНАЧЕННЫЙ ВОДИТЕЛЬ</th>
            </tr>
          </thead>
          <tbody>
            {items.map((order) => {
              const assigned = drivers.find((d) => d.id === order.driverId);
              const availableDrivers = drivers.filter(
                (d) =>
                  d.active &&
                  (d.status === "Свободен" || d.id === order.driverId),
              );
              const closed =
                order.status === "Доставлен" || order.status === "Отменён";
              return (
                <tr key={order.id}>
                  <td>
                    <b>№{order.id}</b>
                  </td>
                  <td>
                    <div className="order-customer">
                      <b>{order.customer}</b>
                      <small>
                        <MapPin size={12} />
                        {order.address}
                      </small>
                    </div>
                  </td>
                  <td>{order.createdAt}</td>
                  <td>
                    {closed ? (
                      <OrderBadge status={order.status} />
                    ) : (
                      <select
                        className={`order-status status-${order.status === "В пути" ? "way" : order.status === "Готовится" ? "prep" : order.status === "Передан курьеру" ? "courier" : "new"}`}
                        value={order.status}
                        onChange={(e) =>
                          onStatusChange(
                            order.id,
                            e.target.value as OrderStatus,
                          )
                        }
                      >
                        {orderStatuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                  <td>
                    {closed ? (
                      <span>{assigned?.name ?? "—"}</span>
                    ) : (
                      <select
                        className="driver-select"
                        value={order.driverId ?? ""}
                        onChange={(e) =>
                          onDriverChange(order.id, e.target.value)
                        }
                      >
                        <option value="">Ожидает свободного водителя</option>
                        {availableDrivers.map((driver) => (
                          <option key={driver.id} value={driver.id}>
                            {driver.name}
                          </option>
                        ))}
                      </select>
                    )}
                    {assigned && (
                      <small className="assigned-driver">
                        ID {assigned.id} · {assigned.phone}
                      </small>
                    )}
                  </td>
                </tr>
              );
            })}
            {!items.length && (
              <tr>
                <td colSpan={5} className="empty">
                  Заказов по выбранным условиям не найдено
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="orders-footnote">
        <ShieldCheck size={15} />
        Свободные водители назначаются автоматически. Завершённые и отменённые
        заказы остаются в истории. Для общей синхронизации потребуется серверный
        API.
      </div>
    </section>
  );
}
