import { useState } from "react";
import { useAuth } from "../../auth/useAuth.js";
import { useCareData } from "../../careLogs/useCareData.js";
import PageHeader from "../../../shared/components/PageHeader.jsx";
import { StatusBadge } from "../../../shared/components/Badge.jsx";
import FormModal from "../../../shared/components/FormModal.jsx";
import PatientForm from "../components/PatientForm.jsx";
import { ROUTES } from "../../../shared/constants/routes.js";
import PatientSearchPagination from "../../../shared/components/PatientSearchPagination.jsx";
import { usePatientSearchPagination } from "../../../shared/hooks/usePatientSearchPagination.js";

function PatientManagementPage() {
  const { user, users } = useAuth();
  const { addPatient, patients } = useCareData();
  const {
    currentPage,
    filteredPatients,
    onSearchChange,
    pagePatients,
    pageSize,
    searchTerm,
    setPage,
    totalPages,
  } = usePatientSearchPagination(patients, 10);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleAddPatient = async (payload) => {
    setError("");
    try {
      const patient = await addPatient(payload);
      setMessage(`${patient.name} was added to ${patient.room}.`);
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
      {error ? <p className="form-error">{error}</p> : null}

      <FormModal
        description="Add patient details, assignment, diagnosis, and care plan."
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title="New patient"
      >
        <PatientForm
          key={`${user.id}-${users.map((registeredUser) => registeredUser.id).join("-")}`}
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
        <PatientSearchPagination
          currentPage={currentPage}
          onPageChange={setPage}
          onSearchChange={onSearchChange}
          pageSize={pageSize}
          searchTerm={searchTerm}
          totalPages={totalPages}
          totalResults={filteredPatients.length}
        />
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
              {pagePatients.length ? (
                pagePatients.map((patient) => (
                  <tr key={patient.id}>
                    <td>
                      <strong>
                        <a href={`#${ROUTES.patientDetail(patient.id)}`}>
                          {patient.name}
                        </a>
                      </strong>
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
              ) : patients.length ? (
                <tr>
                  <td colSpan="5">No matching patients found.</td>
                </tr>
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
