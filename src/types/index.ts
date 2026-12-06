export type ApplicantStatus = "На рассмотрении" | "Одобрена" | "Отклонена";

export type OrderStatus =
  | "Принят"
  | "Готовится"
  | "Передан курьеру"
  | "В пути"
  | "Доставлен"
  | "Отменён";

export type Applicant = {
  id: number;
  name: string;
  initials: string;
  phone: string;
  date: string;
  experience: string;
  status: ApplicantStatus;
  about: string;
  licenseCategory: string;
  licenseValidUntil: string;
  vehicle: string;
  schedule: string;
  medicalCheck: string;
  documents: string;
  dataConsent: string;
  assessment: string;
};

export type Driver = {
  id: number;
  name: string;
  initials: string;
  phone: string;
  status: string;
  active: boolean;
  orders: number;
};

export type DeliveryOrder = {
  id: number;
  customer: string;
  address: string;
  createdAt: string;
  status: OrderStatus;
  driverId: number | null;
};

export type PageName = "Обзор" | "Заявки водителей" | "Водители" | "Заказы";
