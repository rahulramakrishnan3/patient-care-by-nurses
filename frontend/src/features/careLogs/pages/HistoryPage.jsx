import { useMemo, useState } from "react";
import { useAuth } from "../../auth/useAuth.js";
import CareLogTimeline from "../components/CareLogTimeline.jsx";
import { useCareData } from "../useCareData.js";
import PageHeader from "../../../shared/components/PageHeader.jsx";

function HistoryPage() {
  const { user } = useAuth();
  const { careLogs, getVisiblePatients, isLoading, loadError } = useCareData();
  const visiblePatients = getVisiblePatients(user);
  const [patientId, setPatientId] = useState("all");

  const visiblePatientIds = useMemo(
    () => new Set(visiblePatients.map((patient) => patient.id)),
    [visiblePatients],
  );

  const filteredLogs = careLogs.filter((log) => {
    const belongsToVisiblePatient = visiblePatientIds.has(log.patientId);
    const matchesPatient = patientId === "all" || log.patientId === patientId;
    return belongsToVisiblePatient && matchesPatient;
  });

  return (
    <div className="page-stack">
      <PageHeader
        description="Review chronological vitals and care activity across patient records."
        eyebrow={user.role}
        title="History timeline"
      />

      <section className="section-block">
        <div className="filter-bar">
          <label>
            Patient
            <select
              onChange={(event) => setPatientId(event.target.value)}
              value={patientId}
            >
              <option value="all">All patients</option>
              {visiblePatients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.name} - {patient.room}
                </option>
              ))}
            </select>
          </label>
        </div>
        {isLoading ? (
          <div className="empty-state" role="status">
            <p>Loading patient and care history...</p>
          </div>
        ) : loadError ? (
          <div className="empty-state" role="alert">
            <h2>Care history is unavailable</h2>
            <p>{loadError}</p>
          </div>
        ) : (
          <CareLogTimeline logs={filteredLogs} />
        )}
      </section>
    </div>
  );
}

export default HistoryPage;
