import { useState } from "react";
import { useAuth } from "../../auth/useAuth.js";
import { useCareData } from "../../careLogs/useCareData.js";
import PageHeader from "../../../shared/components/PageHeader.jsx";
import { StatusBadge } from "../../../shared/components/Badge.jsx";
import FormModal from "../../../shared/components/FormModal.jsx";
import PatientForm from "../components/PatientForm.jsx";

function PatientManagementPage() {
  const { user, users } = useAuth();
  const { addPatient, patients } = useCareData();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [message, setMessage] = useState("");

  const handleAddPatient = (payload) => {
    const patient = addPatient(payload);
    setMessage(`${patient.name} was added to ${patient.room}.`);
    setIsFormOpen(false);
  };

  return (
    <div className="page-stack">
      <PageHeader
        actions={
          <button
            className="button button--primary"
            onClick={() => setIsFormOpen(true)}
            type="button"
          >
            + Add patient
          </button>
        }
        description="Create structured patient records for ward care tracking."
        eyebrow="Doctor"
        title="Patient management"
      />

      {message ? <p className="success-banner">{message}</p> : null}

      <FormModal
        description="Add patient details, assignment, diagnosis, and care plan."
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title="New patient"
      >
        <PatientForm
          currentUser={user}
          isFramed={false}
          onCancel={() => setIsFormOpen(false)}
          onSubmit={handleAddPatient}
          users={users}
        />
      </FormModal>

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
              {patients.length ? (
                patients.map((patient) => (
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
                ))
              ) : (
                <tr>
                  <td colSpan="5">No patient records yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default PatientManagementPage;
