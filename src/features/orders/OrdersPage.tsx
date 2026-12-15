import { MapPin, Search, ShieldCheck, SlidersHorizontal } from "lucide-react";
import type { DeliveryOrder, Driver } from "../../types";
import { OrderBadge } from "../../components/common/UI";

const statusTone: Record<string, string> = {
  CREATED: "new", ASSIGNED: "courier", PREPARING: "prep", ON_THE_WAY: "way",
};
/** Водителя можно назначить или заменить, пока он не принял заказ (как в DeliveryService.assignByAdmin). */
const canAssign = (order: DeliveryOrder) => order.statusCode === "CREATED" || order.statusCode === "ASSIGNED";
const rubles = (value: number) => value.toLocaleString("ru-RU", { maximumFractionDigits: 2 }) + " ₽";

export function OrdersPage({ items, allCount, activeCount, completedCount, drivers, query, onQueryChange, filter, onFilterChange, onStatusChange, onDriverChange }: {
  items: DeliveryOrder[]; allCount: number; activeCount: number; completedCount: number; drivers: Driver[];
  query: string; onQueryChange: (value: string) => void; filter: string; onFilterChange: (value: string) => void;
  onStatusChange: (order: DeliveryOrder, status: "CANCELLED" | "DELIVERED") => void;
  onDriverChange: (order: DeliveryOrder, driverId: string) => void;
}) {
  const readyDrivers = drivers.filter((d) => d.active && d.online && d.statusCode === "FREE").length;
  return <section className="panel listing orders-panel">
    <div className="panelhead listhead"><div><h2>Все заказы</h2><p>Всего: {allCount} · В работе: {activeCount} · Завершено: {completedCount} · Свободных водителей на линии: {readyDrivers}</p></div>
      <div className="tools orders-tools"><div className="search"><Search size={16}/><input value={query} onChange={(e) => onQueryChange(e.target.value)} placeholder="Поиск по заказу, телефону, адресу или водителю"/></div>
        <div className="filter"><SlidersHorizontal size={15}/><select value={filter} onChange={(e) => onFilterChange(e.target.value)}>
          <option>Все заказы</option><option>Активные</option><option>Завершённые</option><option>Отменённые</option>
        </select></div>
      </div>
    </div>
    <div className="scroll"><table className="orders-table"><thead><tr><th>ЗАКАЗ</th><th>КЛИЕНТ И АДРЕС</th><th>ВРЕМЯ</th><th>СТАТУС</th><th>НАЗНАЧЕННЫЙ ВОДИТЕЛЬ</th></tr></thead>
      <tbody>{items.map((order) => {
        const assigned = drivers.find((d) => d.id === order.driverId);
        // Бэкенд не даст назначить заблокированного или водителя «в пути»; офлайн-водителя назначить можно, но он не увидит заказ
        const candidates = drivers.filter((d) => d.id === order.driverId || (d.active && d.statusCode !== "ON_ROUTE"));
        const closed = order.statusCode === "DELIVERED" || order.statusCode === "CANCELLED";
        return <tr key={order.id}>
          <td><b>№{order.number}</b><small className="assigned-driver">{rubles(order.total)}</small></td>
          <td><div className="order-customer"><b>{order.customer}</b><small><MapPin size={12}/>{order.address}</small></div></td>
          <td>{order.createdAt}{order.etaMinutes != null && !closed && <small className="assigned-driver">≈ {order.etaMinutes} мин</small>}</td>
          <td>{closed ? <OrderBadge status={order.status}/> :
            <select className={`order-status status-${statusTone[order.statusCode] ?? "new"}`} value=""
              onChange={(e) => { if (e.target.value) onStatusChange(order, e.target.value as "CANCELLED" | "DELIVERED"); }}>
              <option value="">{order.status}</option>
              {order.statusCode === "ON_THE_WAY" && <option value="DELIVERED">Отметить «Доставлен»</option>}
              <option value="CANCELLED">Отменить заказ</option>
            </select>}</td>
          <td>{closed || !canAssign(order) ? <span>{assigned?.name ?? "—"}</span> :
            <select className="driver-select" value={order.driverId ?? ""} onChange={(e) => onDriverChange(order, e.target.value)}>
              <option value="">{order.driverId ? "Неизвестный водитель" : "Ожидает свободного водителя"}</option>
              {candidates.map((driver) => <option key={driver.id} value={driver.id}>
                {driver.name} · {driver.status}{driver.online ? "" : " · офлайн"}
              </option>)}
            </select>}
          {assigned && <small className="assigned-driver">{assigned.phone} · {assigned.online ? "на связи" : "офлайн"}</small>}</td>
        </tr>;
      })}
      {!items.length && <tr><td colSpan={5} className="empty">Заказов по выбранным условиям не найдено</td></tr>}</tbody>
    </table></div>
    <div className="orders-footnote"><ShieldCheck size={15}/>Сервер назначает заказ ближайшему свободному водителю на линии (статус «Свободен» и передаёт геопозицию). Пока таких нет, попытка повторяется каждые 5 секунд; если водитель не принял заказ за 60 секунд, заказ уходит следующему. Список обновляется автоматически.</div>
  </section>;
}
