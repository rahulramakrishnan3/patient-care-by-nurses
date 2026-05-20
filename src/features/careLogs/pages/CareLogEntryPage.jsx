import { useState } from "react";
import { useAuth } from "../../auth/useAuth.js";
import CareLogForm from "../components/CareLogForm.jsx";
import { useCareData } from "../useCareData.js";
import PageHeader from "../../../shared/components/PageHeader.jsx";

function CareLogEntryPage() {
  const { user } = useAuth();
  const { addCareLog, getVisiblePatients } = useCareData();
  const [message, setMessage] = useState("");
  const visiblePatients = getVisiblePatients(user);

  const handleSubmit = (payload) => {
    const log = addCareLog(payload, user);
    const patient = visiblePatients.find((item) => item.id === log.patientId);
    setMessage(`Care log saved for ${patient?.name ?? "patient"}.`);
  };

  return (
    <div className="page-stack">
      <PageHeader
        description="Capture vitals, activities, notes, and escalation status."
        eyebrow={user.role}
        title="Care log entry"
      />

      {message ? <p className="success-banner">{message}</p> : null}

      <section className="section-block">
        <div className="section-block__header">
          <h2>Daily care record</h2>
        </div>
        <CareLogForm onSubmit={handleSubmit} patients={visiblePatients} />
      </section>
    </div>
  );
}

export default CareLogEntryPage;
