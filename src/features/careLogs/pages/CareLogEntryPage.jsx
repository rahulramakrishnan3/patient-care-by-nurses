import { useState } from "react";
import { useAuth } from "../../auth/useAuth.js";
import CareLogForm from "../components/CareLogForm.jsx";
import { useCareData } from "../useCareData.js";
import FormModal from "../../../shared/components/FormModal.jsx";
import PageHeader from "../../../shared/components/PageHeader.jsx";

function CareLogEntryPage() {
  const { user } = useAuth();
  const { addCareLog, getVisiblePatients } = useCareData();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [message, setMessage] = useState("");
  const visiblePatients = getVisiblePatients(user);

  const handleSubmit = (payload) => {
    const log = addCareLog(payload, user);
    const patient = visiblePatients.find((item) => item.id === log.patientId);
    setMessage(`Care log saved for ${patient?.name ?? "patient"}.`);
    setIsFormOpen(false);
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
        <div className="form-launch-panel">
          <h2>Daily care record</h2>
          <button
            className="button button--secondary"
            disabled={!visiblePatients.length}
            onClick={() => setIsFormOpen(true)}
            type="button"
          >
            Open form
          </button>
        </div>
      </section>

      <FormModal
        description="Record vitals, activities, notes, and follow-up status."
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title="Daily care record"
      >
        <CareLogForm
          isFramed={false}
          onCancel={() => setIsFormOpen(false)}
          onSubmit={handleSubmit}
          patients={visiblePatients}
        />
      </FormModal>
    </div>
  );
}

export default CareLogEntryPage;
