import { StatusBadge } from "../../../shared/components/Badge.jsx";
import { ROUTES } from "../../../shared/constants/routes.js";

function PatientCard({ patient, primaryAction }) {
  const actionPath = primaryAction === "log" ? ROUTES.logEntry : ROUTES.history;
  const actionLabel = primaryAction === "log" ? "Add care log" : "View history";

  return (
    <article className="patient-card">
      <div className="patient-card__top">
        <div>
          <p className="eyebrow">{patient.room}</p>
          <h2>{patient.name}</h2>
          <p>
            {patient.age} years, {patient.gender}
          </p>
        </div>
        <StatusBadge status={patient.status} />
      </div>

      <dl className="patient-vitals">
        <div>
          <dt>BP</dt>
          <dd>{patient.lastVitals.bloodPressure}</dd>
        </div>
        <div>
          <dt>Pulse</dt>
          <dd>{patient.lastVitals.pulse}</dd>
        </div>
        <div>
          <dt>Temp</dt>
          <dd>{patient.lastVitals.temperature}</dd>
        </div>
        <div>
          <dt>SpO2</dt>
          <dd>{patient.lastVitals.oxygen}</dd>
        </div>
      </dl>

      <div className="patient-card__meta">
        <span>{patient.condition}</span>
        <span>Risk: {patient.riskLevel}</span>
      </div>

      <a className="button button--secondary" href={`#${actionPath}`}>
        {actionLabel}
      </a>
    </article>
  );
}

export default PatientCard;
