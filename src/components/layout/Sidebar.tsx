import {
  Bell,
  ChevronRight,
  LayoutDashboard,
  FileText,
  Users,
  ClipboardList,
  Menu,
  ShieldCheck,
} from "lucide-react";
import type { PageName } from "../../types";

const navigation: { label: PageName; Icon: typeof LayoutDashboard }[] = [
  { label: "Обзор", Icon: LayoutDashboard },
  { label: "Заявки водителей", Icon: FileText },
  { label: "Водители", Icon: Users },
  { label: "Заказы", Icon: ClipboardList },
];

export function Sidebar({
  page,
  pending,
  open,
  onNavigate,
  onClose,
}: {
  page: PageName;
  pending: number;
  open: boolean;
  onNavigate: (page: PageName) => void;
  onClose: () => void;
}) {
  return (
    <>
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand">
          <span className="mark">
            <i />
            <i />
            <i />
            <i />
          </span>
          NewFast<span>Pizza</span>
        </div>
        <div className="cap">РАБОЧЕЕ ПРОСТРАНСТВО</div>
        <nav>
          {navigation.map(({ label, Icon }) => (
            <button
              key={label}
              className={`nav ${page === label ? "selected" : ""}`}
              onClick={() => onNavigate(label)}
            >
              <Icon size={18} />
              {label}
              {label === "Заявки водителей" && pending > 0 && <b>{pending}</b>}
            </button>
          ))}
        </nav>
        <div className="side-bottom">
          <div className="tip">
            <ShieldCheck size={19} />
            <b>Панель администратора</b>
            <p>Управление заявками и доступом водителей</p>
          </div>
          <div className="admin">
            <span className="avatar dark">АП</span>
            <span>
              <b>Администратор</b>
              <small>Администратор системы</small>
            </span>
          </div>
        </div>
      </aside>
      {open && (
        <button aria-label="Закрыть меню" className="scrim" onClick={onClose} />
      )}
    </>
  );
}

export function Topbar({
  page,
  onMenuClick,
}: {
  page: PageName;
  onMenuClick: () => void;
}) {
  return (
    <header className="top">
      <button className="hamb" onClick={onMenuClick} aria-label="Открыть меню">
        <Menu />
      </button>
      <div className="crumb">
        NewFastPizza <ChevronRight size={14} />
        <b>{page}</b>
      </div>
      <div className="topright">
        <span>Воскресенье, 6 декабря</span>
        <button className="bell" aria-label="Уведомления">
          <Bell size={18} />
          <i />
        </button>
        <span className="avatar dark">АП</span>
      </div>
    </header>
  );
}
