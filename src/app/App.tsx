import { CalendarDays } from "lucide-react";
import { Sidebar, Topbar } from "../components/layout/Sidebar";
import { ApplicantModal } from "../components/common/ApplicantModal";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { ApplicantsPage } from "../features/applicants/ApplicantsPage";
import { DriversPage } from "../features/drivers/DriversPage";
import { OrdersPage } from "../features/orders/OrdersPage";
import { useAdminPanel } from "../hooks/useAdminPanel";
import type { PageName } from "../types";

export default function App() {
  const admin = useAdminPanel();
  const description: Record<PageName, string> = {
    "Обзор": "Здесь собрана основная информация о работе службы доставки.",
    "Заявки водителей": "Проверяйте кандидатов и управляйте доступом к приложению.",
    "Водители": "Управляйте учётными записями и доступом водителей.",
    "Заказы": "Контролируйте активные, завершённые и отменённые заказы.",
  };

  return <div className="app">
    <Sidebar page={admin.page} pending={admin.pendingApplicants} open={admin.mobileMenuOpen}
      onNavigate={admin.navigate} onClose={() => admin.setMobileMenuOpen(false)}/>
    <main className="main">
      <Topbar page={admin.page} onMenuClick={() => admin.setMobileMenuOpen((open) => !open)}/>
      <div className="content">
        <div className="heading"><div><h1>{admin.page === "Обзор" ? "Панель администратора" : admin.page}</h1><p>{description[admin.page]}</p></div>
          <div className="date"><CalendarDays size={16}/>6 декабря 2026</div>
        </div>

        {admin.page === "Обзор" && <DashboardPage
          applicants={admin.applicants} drivers={admin.drivers} orders={admin.orders}
          activeCount={admin.activeOrders.length} completedCount={admin.completedOrders.length}
          pending={admin.pendingApplicants}
          onOpenApplicants={() => admin.navigate("Заявки водителей")}
          onOpenDrivers={() => admin.navigate("Водители")}
          onOpenOrders={() => admin.navigate("Заказы")}
          onSelectApplicant={admin.setSelectedApplicant}
        />}

        {admin.page === "Заявки водителей" && <ApplicantsPage
          items={admin.visibleApplicants} totalCount={admin.applicants.length} pendingCount={admin.pendingApplicants}
          query={admin.query} onQueryChange={admin.setQuery}
          filter={admin.applicantFilter} onFilterChange={admin.setApplicantFilter}
          onSelect={admin.setSelectedApplicant}
        />}

        {admin.page === "Водители" && <DriversPage
          items={admin.visibleDrivers} query={admin.query} onQueryChange={admin.setQuery}
          onToggle={admin.toggleDriver}
        />}

        {admin.page === "Заказы" && <OrdersPage
          items={admin.visibleOrders} allCount={admin.orders.length}
          activeCount={admin.activeOrders.length} completedCount={admin.completedOrders.length}
          drivers={admin.drivers} query={admin.query} onQueryChange={admin.setQuery}
          filter={admin.orderFilter} onFilterChange={admin.setOrderFilter}
          onStatusChange={admin.changeOrderStatus} onDriverChange={admin.changeOrderDriver}
        />}
      </div>
    </main>

    <ApplicantModal applicant={admin.selectedApplicant} onClose={() => admin.setSelectedApplicant(null)} onDecide={admin.decideApplicant}/>
    {admin.toast && <div className="toast"><span className="toast-check">✓</span>{admin.toast}</div>}
  </div>;
}
