export type ApplicantStatus = "На рассмотрении" | "Одобрена" | "Отклонена";

/** Статусы заказа в бэкенде (cart-service, OrderStatus). */
export type OrderStatusCode = "CREATED" | "ASSIGNED" | "PREPARING" | "ON_THE_WAY" | "DELIVERED" | "CANCELLED";

/** Подписи статусов заказа для администратора. */
export type OrderStatus =
  | "Принят"
  | "Назначен водитель"
  | "Готовится"
  | "В пути"
  | "Доставлен"
  | "Отменён";

/** Результат проверки кандидата (tracking-service, CheckStatus). */
export type CheckStatus = "NOT_CHECKED" | "PASSED" | "FAILED";
export type CheckName = "documentsCheck" | "medicalCheck" | "skillsCheck";

export type Applicant = {
  id: string;
  name: string;
  initials: string;
  login: string;
  phone: string;
  city: string;
  date: string;
  experience: string;
  status: ApplicantStatus;
  about: string;
  licenseCategory: string;
  licenseValidUntil: string;
  vehicle: string;
  schedule: string;
  dataConsent: string;
  documentsCheck: CheckStatus;
  medicalCheck: CheckStatus;
  skillsCheck: CheckStatus;
};

export type Driver = {
  id: string;
  name: string;
  initials: string;
  login: string;
  phone: string;
  /** Рабочий статус из бэкенда: FREE, ON_ROUTE, AT_BRANCH. */
  statusCode: "FREE" | "ON_ROUTE" | "AT_BRANCH";
  status: string;
  /** Не заблокирован. */
  active: boolean;
  /** Присылает геопозицию — только такие водители получают заказы автоматически. */
  online: boolean;
  orders: number;
};

export type DeliveryOrder = {
  id: string;
  /** Короткий номер для интерфейса — первые символы UUID. */
  number: string;
  customer: string;
  address: string;
  createdAt: string;
  status: OrderStatus;
  statusCode: OrderStatusCode;
  driverId: string | null;
  total: number;
  etaMinutes: number | null;
};

export type PageName = "Обзор" | "Заявки водителей" | "Водители" | "Заказы";
