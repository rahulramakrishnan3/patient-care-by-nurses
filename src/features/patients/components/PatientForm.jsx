import { useState } from "react";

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

function PatientForm({ isFramed = true, onCancel, onSubmit }) {
  const [form, setForm] = useState(initialForm);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(form);
    setForm(initialForm);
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
        <input
          name="assignedNurse"
          onChange={updateField}
          required
          type="text"
          value={form.assignedNurse}
        />
      </label>
      <label>
        Attending doctor
        <input
          name="attendingDoctor"
          onChange={updateField}
          required
          type="text"
          value={form.attendingDoctor}
        />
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

      <div className="form-grid__actions">
        {onCancel ? (
          <button className="button button--ghost" onClick={onCancel} type="button">
            Cancel
          </button>
        ) : null}
        <button className="button button--primary" type="submit">
          Save patient
        </button>
      </div>
    </form>
  );
}

export default PatientForm;
