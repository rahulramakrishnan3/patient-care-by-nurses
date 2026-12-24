import { useState } from "react";
import { ROLES } from "../../../shared/constants/roles.js";

const initialForm = {
  age: "",
  assignedNurse: "",
  attendingDoctor: "",
  carePlan: "",
  condition: "",
  diagnosis: "",
  gender: "Female",
  name: "",
  riskLevel: "Low",
  room: "",
  status: "Stable",
};

function PatientForm({
  currentUser,
  error = "",
  initialPatient,
  isFramed = true,
  onCancel,
  onSubmit,
  submitLabel = "Save patient",
  users = [],
}) {
  const doctors = users.filter((user) => user.role === ROLES.DOCTOR);
  const nurses = users.filter((user) => user.role === ROLES.NURSE);
  const [form, setForm] = useState(() => ({
    ...initialForm,
    ...initialPatient,
    age: initialPatient ? String(initialPatient.age) : "",
    attendingDoctor:
      initialPatient?.attendingDoctor ??
      (currentUser?.role === ROLES.DOCTOR
        ? currentUser.name
        : doctors[0]?.name ?? ""),
    assignedNurse: initialPatient?.assignedNurse ?? nurses[0]?.name ?? "",
  }));
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      const saved = await onSubmit({
        age: form.age,
        assignedNurse: form.assignedNurse,
        attendingDoctor: form.attendingDoctor,
        carePlan: form.carePlan,
        condition: form.condition,
        diagnosis: form.diagnosis,
        gender: form.gender,
        name: form.name,
        riskLevel: form.riskLevel,
        room: form.room,
        status: form.status,
      });
      if (!saved) return;
      if (!initialPatient) {
        setForm((current) => ({
          ...initialForm,
          assignedNurse: current.assignedNurse,
          attendingDoctor: current.attendingDoctor,
        }));
      }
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
        Patient name
        <input
          name="name"
          onChange={updateField}
          required
          type="text"
          value={form.name}
        />
      </label>
      <label>
        Age
        <input
          min="0"
          name="age"
          onChange={updateField}
          required
          type="number"
          value={form.age}
        />
      </label>
      <label>
        Gender
        <select name="gender" onChange={updateField} value={form.gender}>
          <option>Female</option>
          <option>Male</option>
          <option>Other</option>
        </select>
      </label>
      <label>
        Room
        <input
          name="room"
          onChange={updateField}
          required
          type="text"
          value={form.room}
        />
      </label>
      <label>
        Condition
        <input
          name="condition"
          onChange={updateField}
          required
          type="text"
          value={form.condition}
        />
      </label>
      <label>
        Diagnosis
        <input
          name="diagnosis"
          onChange={updateField}
          required
          type="text"
          value={form.diagnosis}
        />
      </label>
      <label>
        Risk level
        <select name="riskLevel" onChange={updateField} value={form.riskLevel}>
          <option>Low</option>
          <option>Moderate</option>
          <option>High</option>
        </select>
      </label>
      <label>
        Status
        <select name="status" onChange={updateField} value={form.status}>
          <option>Stable</option>
          <option>Needs review</option>
          <option>Critical</option>
        </select>
      </label>
      <label>
        Assigned nurse
        <select
          disabled={!nurses.length}
          name="assignedNurse"
          onChange={updateField}
          required
          value={form.assignedNurse}
        >
          <option value="">
            {nurses.length ? "Select nurse" : "No nurses registered"}
          </option>
          {nurses.map((nurse) => (
            <option key={nurse.id} value={nurse.name}>
              {nurse.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Attending doctor
        <select
          disabled={!doctors.length}
          name="attendingDoctor"
          onChange={updateField}
          required
          value={form.attendingDoctor}
        >
          <option value="">
            {doctors.length ? "Select doctor" : "No doctors registered"}
          </option>
          {doctors.map((doctor) => (
            <option key={doctor.id} value={doctor.name}>
              {doctor.name}
            </option>
          ))}
        </select>
      </label>
      <label className="form-grid__wide">
        Care plan
        <textarea
          name="carePlan"
          onChange={updateField}
          required
          rows="4"
          value={form.carePlan}
        />
      </label>

      {error ? (
        <p className="form-error form-grid__wide" role="alert">
          {error}
        </p>
      ) : null}

      <div className="form-grid__actions">
        {onCancel ? (
          <button className="button button--ghost" onClick={onCancel} type="button">
            Cancel
          </button>
        ) : null}
        <button
          className="button button--primary"
          disabled={!doctors.length || !nurses.length || isSubmitting}
          type="submit"
        >
          {isSubmitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default PatientForm;
