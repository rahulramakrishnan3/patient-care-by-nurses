import { useState } from "react";
import { useAuth } from "../../auth/useAuth.js";
import CareLogForm from "../components/CareLogForm.jsx";
import { useCareData } from "../useCareData.js";
import FormModal from "../../../shared/components/FormModal.jsx";
import PageHeader from "../../../shared/components/PageHeader.jsx";

function CareLogEntryPage() {
  const { user } = useAuth();
  const {
    addCareLog,
    careLogs,
    getVisiblePatients,
    isLoading,
    loadError,
  } = useCareData();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const visiblePatients = getVisiblePatients(user);

  const handleSubmit = async (payload) => {
    setError("");
    try {
      const log = await addCareLog(payload);
      const patient = visiblePatients.find((item) => item.id === log.patientId);
      setMessage(`Care log saved for ${patient?.name ?? "patient"}.`);
      setIsFormOpen(false);
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    }
  };

  return (
    <div className="page-stack">
      <PageHeader
        description="Capture vitals, activities, notes, and escalation status."
        eyebrow={user.role}
        title="Care log entry"
      />

      {message ? (
        <p className="success-banner" role="status">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}
      {isLoading ? (
        <p className="form-hint" role="status">
          Loading patients and care history...
        </p>
      ) : null}
      {loadError ? (
        <p className="form-error" role="alert">
          {loadError}
        </p>
      ) : null}

      <section className="section-block">
        <div className="form-launch-panel">
          <h2>Daily care record</h2>
          <button
            className="button button--secondary"
            disabled={isLoading || !visiblePatients.length}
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
          careLogs={careLogs}
          error={error}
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
