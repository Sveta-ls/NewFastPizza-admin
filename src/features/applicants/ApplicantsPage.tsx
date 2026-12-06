import { ChevronRight, Search, SlidersHorizontal } from "lucide-react";
import type { Applicant } from "../../types";
import { ApplicantBadge, Person } from "../../components/common/UI";

export function ApplicantsPage({
  items,
  totalCount,
  pendingCount,
  query,
  onQueryChange,
  filter,
  onFilterChange,
  onSelect,
}: {
  items: Applicant[];
  totalCount: number;
  pendingCount: number;
  query: string;
  onQueryChange: (value: string) => void;
  filter: string;
  onFilterChange: (value: string) => void;
  onSelect: (item: Applicant) => void;
}) {
  return (
    <section className="panel listing">
      <div className="panelhead listhead">
        <div>
          <h2>Заявки кандидатов</h2>
          <p>
            Всего заявок: {totalCount} · На рассмотрении: {pendingCount}
          </p>
        </div>
        <div className="tools">
          <div className="search">
            <Search size={16} />
            <input
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Поиск по имени или телефону"
            />
          </div>
          <div className="filter">
            <SlidersHorizontal size={15} />
            <select
              value={filter}
              onChange={(e) => onFilterChange(e.target.value)}
            >
              <option>Все заявки</option>
              <option>На рассмотрении</option>
              <option>Одобрена</option>
              <option>Отклонена</option>
            </select>
          </div>
        </div>
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>КАНДИДАТ</th>
              <th>ТЕЛЕФОН</th>
              <th>ДАТА ПОДАЧИ</th>
              <th>ОПЫТ</th>
              <th>СТАТУС</th>
              <th>ДЕЙСТВИЕ</th>
            </tr>
          </thead>
          <tbody>
            {items.map((a) => (
              <tr key={a.id}>
                <td>
                  <Person
                    name={a.name}
                    initials={a.initials}
                    sub={`Заявка №${a.id}`}
                  />
                </td>
                <td>{a.phone}</td>
                <td>{a.date}</td>
                <td>{a.experience}</td>
                <td>
                  <ApplicantBadge status={a.status} />
                </td>
                <td>
                  <button className="outline" onClick={() => onSelect(a)}>
                    Подробнее <ChevronRight size={14} />
                  </button>
                </td>
              </tr>
            ))}
            {!items.length && (
              <tr>
                <td colSpan={6} className="empty">
                  Ничего не найдено
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
