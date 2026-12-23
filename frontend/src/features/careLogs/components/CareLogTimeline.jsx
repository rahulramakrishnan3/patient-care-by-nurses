import { StatusBadge } from "../../../shared/components/Badge.jsx";
import { formatDateTime } from "../../../shared/utils/date.js";
import { useCareData } from "../useCareData.js";

function CareLogTimeline({ compact = false, logs, patient: knownPatient }) {
  const { getPatientById } = useCareData();

  if (!logs.length) {
    return (
      <div className="empty-state empty-state--small">
        <h2>No care logs yet</h2>
        <p>New entries will appear here after they are saved.</p>
      </div>
    );
  }

  return (
    <ol className={compact ? "timeline timeline--compact" : "timeline"}>
      {logs.map((log) => {
        const patient =
          knownPatient?.id === log.patientId
            ? knownPatient
            : getPatientById(log.patientId);

        return (
          <li className="timeline-item" key={log.id}>
            <div className="timeline-item__marker" aria-hidden="true" />
            <article className="timeline-card">
              <div className="timeline-card__header">
                <div>
                  <p className="eyebrow">{formatDateTime(log.recordedAt)}</p>
                  <h2>{patient?.name ?? "Unknown patient"}</h2>
                </div>
                <StatusBadge status={log.alertLevel} />
              </div>

              <dl className="patient-vitals">
                <div>
                  <dt>BP</dt>
                  <dd>{log.vitals.bloodPressure}</dd>
                </div>
                <div>
                  <dt>Pulse</dt>
                  <dd>{log.vitals.pulse}</dd>
                </div>
                <div>
                  <dt>Temp</dt>
                  <dd>{log.vitals.temperature}</dd>
                </div>
                <div>
                  <dt>SpO2</dt>
                  <dd>{log.vitals.oxygen}</dd>
                </div>
              </dl>

              {!compact ? (
                <div className="timeline-card__details">
                  <p>{log.notes}</p>
                  <ul>
                    <li>{log.activities.medication || "Medication not noted"}</li>
                    <li>{log.activities.meals || "Meals not noted"}</li>
                    <li>{log.activities.hygiene || "Hygiene not noted"}</li>
                    <li>{log.activities.mobility || "Mobility not noted"}</li>
                  </ul>
                </div>
              ) : (
                <p>{log.notes}</p>
              )}

              <footer className="timeline-card__footer">
                <span>
                  Logged by {log.authorName} ({log.authorRole})
                </span>
                {log.followUpNeeded ? <strong>Follow-up required</strong> : null}
              </footer>
            </article>
          </li>
        );
      })}
    </ol>
  );
}

export default CareLogTimeline;
