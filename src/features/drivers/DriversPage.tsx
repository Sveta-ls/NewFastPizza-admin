import { Search } from "lucide-react";
import type { Driver } from "../../types";
import { ApplicantBadge, Person } from "../../components/common/UI";

export function DriversPage({
  items,
  query,
  onQueryChange,
  onToggle,
}: {
  items: Driver[];
  query: string;
  onQueryChange: (value: string) => void;
  onToggle: (driver: Driver) => void;
}) {
  return (
    <section className="panel listing">
      <div className="panelhead listhead">
        <div>
          <h2>Водители филиала</h2>
          <p>Управление учётными записями и доступом</p>
        </div>
        <div className="tools">
          <div className="search">
            <Search size={16} />
            <input
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Поиск водителя"
            />
          </div>
        </div>
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>ВОДИТЕЛЬ</th>
              <th>ТЕЛЕФОН</th>
              <th>ЗАКАЗОВ</th>
              <th>РАБОЧИЙ СТАТУС</th>
              <th>ДОСТУП</th>
              <th>ДЕЙСТВИЕ</th>
            </tr>
          </thead>
          <tbody>
            {items.map((d) => (
              <tr key={d.id}>
                <td>
                  <Person
                    name={d.name}
                    initials={d.initials}
                    sub={`ID ${d.id}`}
                  />
                </td>
                <td>{d.phone}</td>
                <td>{d.orders}</td>
                <td>
                  <span className={`work ${d.active ? "free" : "blocked"}`}>
                    ● {d.status}
                  </span>
                </td>
                <td>
                  <ApplicantBadge
                    status={d.active ? "Одобрена" : "Отклонена"}
                  />
                </td>
                <td>
                  <button
                    className={`outline ${d.active ? "danger" : ""}`}
                    onClick={() => onToggle(d)}
                  >
                    {d.active ? "Заблокировать" : "Разблокировать"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
