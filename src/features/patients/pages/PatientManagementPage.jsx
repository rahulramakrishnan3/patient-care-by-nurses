import { useState } from "react";
import { useCareData } from "../../careLogs/useCareData.js";
import PageHeader from "../../../shared/components/PageHeader.jsx";
import { StatusBadge } from "../../../shared/components/Badge.jsx";
import PatientForm from "../components/PatientForm.jsx";

function PatientManagementPage() {
  const { addPatient, patients } = useCareData();
  const [message, setMessage] = useState("");

  const handleAddPatient = (payload) => {
    const patient = addPatient(payload);
    setMessage(`${patient.name} was added to ${patient.room}.`);
  };

  return (
    <div className="page-stack">
      <PageHeader
        description="Create structured patient records for ward care tracking."
        eyebrow="Doctor"
        title="Patient management"
      />

      {message ? <p className="success-banner">{message}</p> : null}

      <section className="section-block">
        <div className="section-block__header">
          <h2>New patient</h2>
        </div>
        <PatientForm onSubmit={handleAddPatient} />
      </section>

      <section className="section-block">
        <div className="section-block__header">
          <h2>Patient records</h2>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Room</th>
                <th>Diagnosis</th>
                <th>Nurse</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((patient) => (
                <tr key={patient.id}>
                  <td>
                    <strong>{patient.name}</strong>
                    <span>{patient.age} years</span>
                  </td>
                  <td>{patient.room}</td>
                  <td>{patient.diagnosis}</td>
                  <td>{patient.assignedNurse}</td>
                  <td>
                    <StatusBadge status={patient.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default PatientManagementPage;
