import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { CalendarDays, LogOut, RefreshCw } from "lucide-react";
import { Sidebar, Topbar } from "../components/layout/Sidebar";
import { ApplicantModal } from "../components/common/ApplicantModal";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { ApplicantsPage } from "../features/applicants/ApplicantsPage";
import { DriversPage } from "../features/drivers/DriversPage";
import { OrdersPage } from "../features/orders/OrdersPage";
import { useAdminPanel } from "../hooks/useAdminPanel";
import { getCurrentUser, login, logout, type AdminProfile } from "../api/auth";
import { errorMessage, tokenStore } from "../api/client";
import type { PageName } from "../types";

function LoginScreen({ onLogin }: { onLogin: (login: string, password: string) => Promise<void> }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try { await onLogin(username, password); } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  return <div className="auth-screen"><form className="auth-card" onSubmit={submit}>
    <div className="auth-brand"><span className="mark"><i/><i/><i/><i/></span>NewFast<span>Pizza</span></div>
    <h1>Вход в панель</h1><p>Войдите под учётной записью администратора</p>
    <label>Логин<input autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} required /></label>
    <label>Пароль<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
    {error && <div className="api-error">{error}</div>}
    <button className="auth-submit" disabled={busy}>{busy ? "Входим..." : "Войти"}</button>
  </form></div>;
}

export default function App() {
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [checking, setChecking] = useState(Boolean(tokenStore.access()));
  const [authError, setAuthError] = useState("");
  useEffect(() => {
    if (!tokenStore.access()) return;
    getCurrentUser().then((user) => {
      if (user.role !== "ADMIN") throw new Error("У этой учётной записи нет прав администратора.");
      setProfile(user);
    }).catch((e) => { logout(); setAuthError(errorMessage(e)); })
      .finally(() => setChecking(false));
  }, []);
  async function handleLogin(username: string, password: string) {
    await login(username, password);
    const user = await getCurrentUser();
    setProfile(user); setAuthError("");
  }
  if (checking) return <div className="auth-screen"><div>Проверяем авторизацию...</div></div>;
  if (!profile) return <LoginScreen onLogin={handleLogin}/>;

  return <AdminWorkspace profile={profile} onLogout={() => { logout(); setProfile(null); }} authError={authError}/>;
}

function AdminWorkspace({ profile, onLogout, authError }: { profile: AdminProfile; onLogout: () => void; authError: string }) {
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
          <div className="date"><CalendarDays size={16}/>{new Date().toLocaleDateString("ru-RU")}</div>
        </div>
        <div className="connection-bar">
          <span><i className="connection-dot"/> API подключён · {profile.firstName || profile.login}</span>
          <button onClick={() => void admin.reload()} disabled={admin.loading}><RefreshCw size={14}/>{admin.loading ? "Обновление..." : "Обновить данные"}</button>
          <button onClick={onLogout}><LogOut size={14}/>Выйти</button>
        </div>
        {(admin.error || authError) && <div className="api-error" role="alert">{admin.error || authError}</div>}
        {admin.loading && <div className="api-info">Загружаем заявки и список водителей...</div>}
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
        {admin.page === "Заказы" && <><div className="api-info">Раздел пока использует демонстрационные данные. Серверный API заказов в текущем бэкенде отсутствует; действия не сохраняются.</div><OrdersPage
          items={admin.visibleOrders} allCount={admin.orders.length}
          activeCount={admin.activeOrders.length} completedCount={admin.completedOrders.length}
          drivers={admin.drivers} query={admin.query} onQueryChange={admin.setQuery}
          filter={admin.orderFilter} onFilterChange={admin.setOrderFilter}
          onStatusChange={admin.changeOrderStatus} onDriverChange={admin.changeOrderDriver}
        /></>}
        {admin.page === "Обзор" && <div className="api-info">Заявки и водители загружаются с сервера. Заказы и часть показателей обзора пока демонстрационные — API статистики и заказов ещё не реализовано.</div>}
      </div>
    </main>
    <ApplicantModal applicant={admin.selectedApplicant} onClose={() => admin.setSelectedApplicant(null)} onDecide={admin.decideApplicant}/>
    {admin.toast && <div className="toast"><span className="toast-check">✓</span>{admin.toast}</div>}
  </div>;
}
