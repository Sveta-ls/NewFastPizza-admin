import {
  Activity,
  Bike,
  CheckCircle2,
  ChevronRight,
  FileText,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { Applicant, DeliveryOrder, Driver } from "../../types";
import {
  Stat,
  Person,
  ApplicantBadge,
  OrderBadge,
} from "../../components/common/UI";

export function DashboardPage({
  applicants,
  drivers,
  orders,
  activeCount,
  completedCount,
  pending,
  onOpenApplicants,
  onOpenDrivers,
  onOpenOrders,
  onSelectApplicant,
}: {
  applicants: Applicant[];
  drivers: Driver[];
  orders: DeliveryOrder[];
  activeCount: number;
  completedCount: number;
  pending: number;
  onOpenApplicants: () => void;
  onOpenDrivers: () => void;
  onOpenOrders: () => void;
  onSelectApplicant: (applicant: Applicant) => void;
}) {
  return (
    <>
      <div className="stats">
        <Stat
          icon={<FileText />}
          label="Новые заявки"
          value={String(pending)}
          note="Требуют рассмотрения"
          tone="orange"
        />
        <Stat
          icon={<Activity />}
          label="Заказов всего"
          value={String(orders.length)}
          note="Количество заказов за всё время"
          tone="green"
        />
        <Stat
          icon={<Bike />}
          label="На линии"
          value={String(drivers.filter((d) => d.active).length)}
          note="Доступны или на доставке"
          tone="blue"
        />
        <Stat
          icon={<ShieldCheck />}
          label="Заблокировано"
          value={String(drivers.filter((d) => !d.active).length)}
          note="Нет доступа к заказам"
          tone="gray"
        />
      </div>
      <div className="grid">
        <section className="panel">
          <div className="panelhead">
            <div>
              <h2>Последние заявки</h2>
              <p>Кандидаты, ожидающие решения</p>
            </div>
            <button className="link" onClick={onOpenApplicants}>
              Все заявки <ChevronRight size={15} />
            </button>
          </div>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>КАНДИДАТ</th>
                  <th>ДАТА ЗАЯВКИ</th>
                  <th>ОПЫТ</th>
                  <th>СТАТУС</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {applicants.slice(0, 4).map((a) => (
                  <tr key={a.id}>
                    <td>
                      <Person
                        name={a.name}
                        initials={a.initials}
                        sub={`Заявка №${a.id}`}
                      />
                    </td>
                    <td>{a.date}</td>
                    <td>{a.experience}</td>
                    <td>
                      <ApplicantBadge status={a.status} />
                    </td>
                    <td>
                      <button
                        className="arrow"
                        onClick={() => onSelectApplicant(a)}
                      >
                        <ChevronRight size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="panel quick">
          <div className="panelhead">
            <div>
              <h2>Быстрые действия</h2>
              <p>Основные операции</p>
            </div>
          </div>
          <button onClick={onOpenApplicants}>
            <FileText />
            <span>
              <b>Рассмотреть заявки</b>
              <small>{pending} ожидают решения</small>
            </span>
            <ChevronRight />
          </button>
          <button onClick={onOpenDrivers}>
            <Users />
            <span>
              <b>Список водителей</b>
              <small>Управление доступом</small>
            </span>
            <ChevronRight />
          </button>
          <button onClick={onOpenOrders}>
            <FileText />
            <span>
              <b>Все заказы</b>
              <small>{activeCount} заказов в работе</small>
            </span>
            <ChevronRight />
          </button>
          <div className="note">
            <ShieldCheck size={17} />
            Новые водители смогут получать заказы только после одобрения
            администратором.
          </div>
        </section>
      </div>
      <section className="panel dashboard-orders">
        <div className="panelhead">
          <div>
            <h2>Последние заказы</h2>
            <p>
              В работе: {activeCount} · Завершено: {completedCount}
            </p>
          </div>
          <button className="link" onClick={onOpenOrders}>
            Все заказы <ChevronRight size={15} />
          </button>
        </div>
        <div className="scroll">
          <table className="orders-table dashboard-orders-table">
            <thead>
              <tr>
                <th>ЗАКАЗ</th>
                <th>КЛИЕНТ</th>
                <th>СТАТУС</th>
                <th>ВОДИТЕЛЬ</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 4).map((order) => {
                const driver = drivers.find(
                  (item) => item.id === order.driverId,
                );
                return (
                  <tr key={order.id}>
                    <td>
                      <b>№{order.id}</b>
                    </td>
                    <td>{order.customer}</td>
                    <td>
                      <OrderBadge status={order.status} />
                    </td>
                    <td>{driver?.name ?? "Не назначен"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <div className="system">
        <CheckCircle2 />
        <span>
          <b>Система работает в штатном режиме</b>
          <small>
            Назначение заказов и отслеживание курьеров выполняются серверной
            частью.
          </small>
        </span>
        <strong>● Онлайн</strong>
      </div>
    </>
  );
}
