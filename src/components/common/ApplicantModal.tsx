import {
  Activity,
  Bike,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  MapPin,
  Phone,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";
import type { Applicant, ApplicantStatus } from "../../types";
import { ApplicantBadge, Detail } from "../common/UI";

export function ApplicantModal({
  applicant,
  onClose,
  onDecide,
}: {
  applicant: Applicant | null;
  onClose: () => void;
  onDecide: (applicant: Applicant, status: ApplicantStatus) => void;
}) {
  if (!applicant) return null;
  return (
    <div className="backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modalhead">
          <label>ЗАЯВКА №{applicant.id}</label>
          <button onClick={onClose}>
            <X />
          </button>
        </div>
        <div className="candidate">
          <span className="avatar big">{applicant.initials}</span>
          <div>
            <h2>{applicant.name}</h2>
            <ApplicantBadge status={applicant.status} />
          </div>
        </div>
        <div className="details">
          <Detail
            icon={<Phone />}
            label="Контактный телефон"
            value={applicant.phone}
          />
          <Detail icon={<MapPin />} label="Город" value="Нижний Новгород" />
          <Detail
            icon={<Clock3 />}
            label="Опыт работы"
            value={applicant.experience}
          />
          <Detail
            icon={<FileText />}
            label="Категория водительского удостоверения"
            value={applicant.licenseCategory}
          />
          <Detail
            icon={<CalendarDays />}
            label="Срок действия удостоверения"
            value={applicant.licenseValidUntil}
          />
          <Detail icon={<Bike />} label="Транспорт" value={applicant.vehicle} />
          <Detail
            icon={<Activity />}
            label="Предпочтительный график"
            value={applicant.schedule}
          />
          <Detail
            icon={<CalendarDays />}
            label="Дата подачи"
            value={applicant.date}
          />
        </div>
        <div className="candidate-summary">
          <b>О кандидате</b>
          <p>{applicant.about}</p>
        </div>
        <div className="candidate-summary">
          <b>Проверка перед допуском к работе</b>
          <Detail
            icon={<ShieldCheck />}
            label="Документы"
            value={applicant.documents}
          />
          <Detail
            icon={<CheckCircle2 />}
            label="Согласие на обработку персональных данных"
            value={applicant.dataConsent}
          />
          <Detail
            icon={<Activity />}
            label="Предварительный медосмотр"
            value={applicant.medicalCheck}
          />
          <Detail
            icon={<CheckCircle2 />}
            label="Проверка навыков / испытание"
            value={applicant.assessment}
          />
        </div>
        <div className="note modalnote">
          <ShieldCheck size={17} />
          Одобрение заявки не заменяет оформление трудовых документов и
          обязательные проверки. Допуск к самостоятельной работе — после
          завершения необходимых процедур.
        </div>
        {applicant.status === "На рассмотрении" ? (
          <div className="modalactions">
            <button
              className="reject"
              onClick={() => onDecide(applicant, "Отклонена")}
            >
              <XCircle />
              Отклонить
            </button>
            <button
              className="approve"
              onClick={() => onDecide(applicant, "Одобрена")}
            >
              <CheckCircle2 />
              Одобрить заявку
            </button>
          </div>
        ) : (
          <button className="approve full" onClick={onClose}>
            Закрыть
          </button>
        )}
      </div>
    </div>
  );
}
