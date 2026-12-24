import { useState } from "react";
import CareLogTimeline from "./CareLogTimeline.jsx";
import { toInputDateTime } from "../../../shared/utils/date.js";

const initialForm = {
  alertLevel: "Stable",
  bloodPressure: "",
  followUpNeeded: false,
  hygiene: "",
  meals: "",
  medication: "",
  mobility: "",
  notes: "",
  oxygen: "",
  patientId: "",
  pulse: "",
  recordedAt: toInputDateTime(),
  temperature: "",
};

function CareLogForm({
  careLogs = [],
  error = "",
  isFramed = true,
  onCancel,
  onSubmit,
  patients,
}) {
  const [form, setForm] = useState(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const selectedPatientId = form.patientId || patients[0]?.id || "";
  const selectedPatient = patients.find(
    (patient) => patient.id === selectedPatientId,
  );
  const selectedPatientLogs = careLogs
    .filter((log) => log.patientId === selectedPatientId)
    .slice(0, 3);

  const updateField = (event) => {
    const { checked, name, type, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setIsSubmitting(true);
    try {
      const saved = await onSubmit({
        activities: {
          hygiene: form.hygiene,
          meals: form.meals,
          medication: form.medication,
          mobility: form.mobility,
        },
        alertLevel: form.alertLevel,
        followUpNeeded: form.followUpNeeded,
        notes: form.notes,
        patientId: selectedPatientId,
        recordedAt: new Date(form.recordedAt).toISOString(),
        vitals: {
          bloodPressure: form.bloodPressure,
          oxygen: form.oxygen,
          pulse: form.pulse,
          temperature: form.temperature,
        },
      });
      if (!saved) return;

      setForm((current) => ({
        ...initialForm,
        patientId: current.patientId || selectedPatientId,
        recordedAt: toInputDateTime(),
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      className={`form-grid ${isFramed ? "panel" : "form-grid--flush"}`}
      onSubmit={handleSubmit}
    >
      <label>
        Patient
        <select
          disabled={!patients.length}
          name="patientId"
          onChange={updateField}
          required
          value={selectedPatientId}
        >
          {patients.map((patient) => (
            <option key={patient.id} value={patient.id}>
              {patient.name} - {patient.room}
            </option>
          ))}
        </select>
      </label>

      {selectedPatient ? (
        <section
          aria-live="polite"
          className="form-grid__wide section-block"
        >
          <h2>Previous vitals</h2>
          <dl className="patient-vitals">
            <div>
              <dt>BP</dt>
              <dd>{selectedPatient.lastVitals?.bloodPressure ?? "Not logged"}</dd>
            </div>
            <div>
              <dt>Pulse</dt>
              <dd>{selectedPatient.lastVitals?.pulse ?? "Not logged"}</dd>
            </div>
            <div>
              <dt>Temp</dt>
              <dd>{selectedPatient.lastVitals?.temperature ?? "Not logged"}</dd>
            </div>
            <div>
              <dt>SpO2</dt>
              <dd>{selectedPatient.lastVitals?.oxygen ?? "Not logged"}</dd>
            </div>
          </dl>
          <h2>Recent reports</h2>
          <CareLogTimeline
            compact
            logs={selectedPatientLogs}
            patient={selectedPatient}
          />
        </section>
      ) : null}

      {error ? (
        <p className="form-error form-grid__wide" role="alert">
          {error}
        </p>
      ) : null}

      <label>
        Recorded at
        <input
          name="recordedAt"
          onChange={updateField}
          required
          type="datetime-local"
          value={form.recordedAt}
        />
      </label>

      <label>
        Blood pressure
        <input
          name="bloodPressure"
          onChange={updateField}
          placeholder="120/80"
          required
          type="text"
          value={form.bloodPressure}
        />
      </label>

      <label>
        Pulse
        <input
          min="0"
          name="pulse"
          onChange={updateField}
          required
          type="number"
          value={form.pulse}
        />
      </label>

      <label>
        Temperature
        <input
          min="80"
          name="temperature"
          onChange={updateField}
          required
          step="0.1"
          type="number"
          value={form.temperature}
        />
      </label>

      <label>
        Oxygen
        <input
          max="100"
          min="0"
          name="oxygen"
          onChange={updateField}
          required
          type="number"
          value={form.oxygen}
        />
      </label>

      <label>
        Alert level
        <select name="alertLevel" onChange={updateField} value={form.alertLevel}>
          <option>Stable</option>
          <option>Needs review</option>
          <option>Critical</option>
        </select>
      </label>

      <label>
        Medication
        <textarea
          name="medication"
          onChange={updateField}
          rows="3"
          value={form.medication}
        />
      </label>

      <label>
        Meals
        <textarea
          name="meals"
          onChange={updateField}
          rows="3"
          value={form.meals}
        />
      </label>

      <label>
        Hygiene
        <textarea
          name="hygiene"
          onChange={updateField}
          rows="3"
          value={form.hygiene}
        />
      </label>

      <label>
        Mobility
        <textarea
          name="mobility"
          onChange={updateField}
          rows="3"
          value={form.mobility}
        />
      </label>

      <label className="form-grid__wide">
        Notes
        <textarea
          name="notes"
          onChange={updateField}
          required
          rows="4"
          value={form.notes}
        />
      </label>

      <label className="checkbox-field form-grid__wide">
        <input
          checked={form.followUpNeeded}
          name="followUpNeeded"
          onChange={updateField}
          type="checkbox"
        />
        Requires doctor follow-up
      </label>

      <div className="form-grid__actions">
        {onCancel ? (
          <button className="button button--ghost" onClick={onCancel} type="button">
            Cancel
          </button>
        ) : null}
        <button
          className="button button--primary"
          disabled={!patients.length || isSubmitting}
          type="submit"
        >
          {isSubmitting ? "Saving..." : "Save care log"}
        </button>
      </div>
    </form>
  );
}

export default CareLogForm;
