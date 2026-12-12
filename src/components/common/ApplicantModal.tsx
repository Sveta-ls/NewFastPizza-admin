import type { ReactNode } from "react";
import { Activity, Bike, CalendarDays, CheckCircle2, Clock3, FileText, MapPin, Phone, ShieldCheck, User, X, XCircle } from "lucide-react";
import type { Applicant, ApplicantStatus, CheckName, CheckStatus } from "../../types";
import { ApplicantBadge, Detail } from "../common/UI";

const checkLabel: Record<CheckStatus, string> = {
  NOT_CHECKED: "Не проводилась", PASSED: "Пройдена", FAILED: "Не пройдена",
};

/** Проверка перед допуском: на рассмотрении — выпадающий список (сохраняется на сервере), иначе — только текст. */
function CheckRow({ icon, label, value, editable, onChange }: {
  icon: ReactNode; label: string; value: CheckStatus; editable: boolean; onChange: (value: CheckStatus) => void;
}) {
  return <div className="detail">
    <span>{icon}</span><div><small>{label}</small>
      {editable
        ? <select className="driver-select" value={value} onChange={(e) => onChange(e.target.value as CheckStatus)}>
            {(Object.keys(checkLabel) as CheckStatus[]).map((s) => <option key={s} value={s}>{checkLabel[s]}</option>)}
          </select>
        : <b>{checkLabel[value]}</b>}
    </div>
  </div>;
}

export function ApplicantModal({ applicant, onClose, onDecide, onCheck }: {
  applicant: Applicant | null; onClose: () => void; onDecide: (applicant: Applicant, status: ApplicantStatus) => void;
  onCheck: (applicant: Applicant, check: CheckName, value: CheckStatus) => void;
}) {
  if (!applicant) return null;
  const pending = applicant.status === "На рассмотрении";
  const checks: { key: CheckName; label: string; icon: ReactNode }[] = [
    { key: "documentsCheck", label: "Документы", icon: <ShieldCheck/> },
    { key: "medicalCheck", label: "Предварительный медосмотр", icon: <Activity/> },
    { key: "skillsCheck", label: "Проверка навыков / испытание", icon: <CheckCircle2/> },
  ];
  const allPassed = checks.every((c) => applicant[c.key] === "PASSED");
  return <div className="backdrop" onClick={onClose}>
    <div className="modal" onClick={(e) => e.stopPropagation()}>
      <div className="modalhead"><label>ЗАЯВКА №{applicant.id.slice(0, 8).toUpperCase()}</label><button onClick={onClose}><X/></button></div>
      <div className="candidate"><span className="avatar big">{applicant.initials}</span><div><h2>{applicant.name}</h2><ApplicantBadge status={applicant.status}/></div></div>
      <div className="details">
        <Detail icon={<Phone/>} label="Телефон" value={applicant.phone}/>
        <Detail icon={<User/>} label="Логин" value={applicant.login}/>
        <Detail icon={<MapPin/>} label="Город" value={applicant.city}/>
        <Detail icon={<Clock3/>} label="Опыт работы" value={applicant.experience}/>
        <Detail icon={<FileText/>} label="Категория водительского удостоверения" value={applicant.licenseCategory}/>
        <Detail icon={<CalendarDays/>} label="Срок действия удостоверения" value={applicant.licenseValidUntil}/>
        <Detail icon={<Bike/>} label="Транспорт" value={applicant.vehicle}/>
        <Detail icon={<Activity/>} label="Предпочтительный график" value={applicant.schedule}/>
        <Detail icon={<CalendarDays/>} label="Дата подачи" value={applicant.date}/>
      </div>
      <div className="candidate-summary"><b>О кандидате</b><p style={{ whiteSpace: "pre-line" }}>{applicant.about}</p></div>
      <div className="candidate-summary"><b>Проверка перед допуском к работе</b>
        <Detail icon={<CheckCircle2/>} label="Согласие на обработку персональных данных" value={applicant.dataConsent}/>
        {checks.map((c) => <CheckRow key={c.key} icon={c.icon} label={c.label} value={applicant[c.key]}
          editable={pending} onChange={(value) => onCheck(applicant, c.key, value)}/>)}
      </div>
      <div className="note modalnote"><ShieldCheck size={17}/>{pending && !allPassed
        ? "Не все проверки отмечены как пройденные. Одобрение заявки не заменяет оформление трудовых документов и обязательные проверки."
        : "Одобрение заявки не заменяет оформление трудовых документов и обязательные проверки. Допуск к самостоятельной работе — после завершения необходимых процедур."}</div>
      {pending ? <div className="modalactions">
        <button className="reject" onClick={() => onDecide(applicant, "Отклонена")}><XCircle/>Отклонить</button>
        <button className="approve" onClick={() => onDecide(applicant, "Одобрена")}><CheckCircle2/>Одобрить заявку</button>
      </div> : <button className="approve full" onClick={onClose}>Закрыть</button>}
    </div>
  </div>;
}
