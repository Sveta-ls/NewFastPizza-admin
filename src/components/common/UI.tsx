import type { ReactNode } from "react";
import type { ApplicantStatus, OrderStatus } from "../../types";

export function Stat({
  icon,
  label,
  value,
  note,
  tone,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  note: string;
  tone: string;
}) {
  return (
    <div className="stat">
      <span className={`staticon ${tone}`}>{icon}</span>
      <strong>{value}</strong>
      <b>{label}</b>
      <small>{note}</small>
    </div>
  );
}

export function Person({
  name,
  initials,
  sub,
}: {
  name: string;
  initials: string;
  sub?: string;
}) {
  return (
    <div className="person">
      <span className="avatar">{initials}</span>
      <span>
        <b>{name}</b>
        {sub && <small>{sub}</small>}
      </span>
    </div>
  );
}

export function ApplicantBadge({ status }: { status: ApplicantStatus }) {
  return (
    <span
      className={`badge ${status === "Одобрена" ? "ok" : status === "Отклонена" ? "no" : "wait"}`}
    >
      <i />
      {status}
    </span>
  );
}

export function OrderBadge({ status }: { status: OrderStatus }) {
  const tone =
    status === "Доставлен"
      ? "done"
      : status === "Отменён"
        ? "cancelled"
        : status === "В пути"
          ? "way"
          : status === "Передан курьеру"
            ? "courier"
            : status === "Готовится"
              ? "prep"
              : "new";
  return <span className={`order-badge ${tone}`}>{status}</span>;
}

export function Detail({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="detail">
      <span>{icon}</span>
      <div>
        <small>{label}</small>
        <b>{value}</b>
      </div>
    </div>
  );
}
