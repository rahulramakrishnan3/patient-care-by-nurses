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
  const {
    addPatient,
    careLogs,
    deletePatient,
    isLoading,
    loadError,
    patients,
    searchPatients,
  } = useCareData();
  const {
    currentPage,
    filteredPatients,
    isSearching,
    onSearchChange,
    onRiskLevelChange,
    onSortByChange,
    onSortOrderChange,
    onStatusChange,
    pagePatients,
    pageSize,
    riskLevel,
    searchError,
    searchTerm,
    sortBy,
    sortOrder,
    status,
    setPage,
    totalPages,
  } = usePatientSearchPagination(patients, 10, searchPatients);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deletingPatientId, setDeletingPatientId] = useState(null);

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

  const handleDeletePatient = async (patient) => {
    const linkedLogs = careLogs.filter((log) => log.patientId === patient.id).length;
    const confirmed = window.confirm(
      `Permanently delete ${patient.name} and ${linkedLogs} linked care log${linkedLogs === 1 ? "" : "s"}? This cannot be undone.`,
    );
    if (!confirmed) return;

    setError("");
    setMessage("");
    setDeletingPatientId(patient.id);
    try {
      await deletePatient(patient.id);
      setMessage(
        `${patient.name} and ${linkedLogs} linked care log${linkedLogs === 1 ? "" : "s"} were permanently deleted.`,
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDeletingPatientId(null);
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

      <FormModal
        description="Add patient details, assignment, diagnosis, and care plan."
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title="New patient"
      >
        <PatientForm
          key={`${user.id}-${users.map((registeredUser) => registeredUser.id).join("-")}`}
          currentUser={user}
          error={error}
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
          isSearching={isSearching}
          onPageChange={setPage}
          onSearchChange={onSearchChange}
          onRiskLevelChange={onRiskLevelChange}
          onSortByChange={onSortByChange}
          onSortOrderChange={onSortOrderChange}
          onStatusChange={onStatusChange}
          pageSize={pageSize}
          riskLevel={riskLevel}
          searchError={searchError}
          searchTerm={searchTerm}
          sortBy={sortBy}
          sortOrder={sortOrder}
          status={status}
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
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="6">Loading patient records...</td>
                </tr>
              ) : loadError ? (
                <tr>
                  <td colSpan="6">Patient records could not be loaded.</td>
                </tr>
              ) : isSearching ? (
                <tr>
                  <td colSpan="6">Searching patient records...</td>
                </tr>
              ) : searchError ? (
                <tr>
                  <td colSpan="6">Unable to load matching patients.</td>
                </tr>
              ) : pagePatients.length ? (
                pagePatients.map((patient) => (
                  <tr key={patient.id}>
                    <td data-label="Patient">
                      <strong>
                        <a href={`#${ROUTES.patientDetail(patient.id)}`}>
                          {patient.name}
                        </a>
                      </strong>
                      <span>{patient.age} years</span>
                    </td>
                    <td data-label="Room">{patient.room}</td>
                    <td data-label="Diagnosis">{patient.diagnosis}</td>
                    <td data-label="Nurse">{patient.assignedNurse}</td>
                    <td data-label="Status">
                      <StatusBadge status={patient.status} />
                    </td>
                    <td data-label="Actions">
                      <button
                        className="button button--ghost"
                        disabled={deletingPatientId !== null}
                        onClick={() => handleDeletePatient(patient)}
                        type="button"
                      >
                        {deletingPatientId === patient.id ? "Deleting..." : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))
              ) : patients.length ? (
                <tr>
                  <td colSpan="6">No matching patients found.</td>
                </tr>
              ) : (
                <tr>
                  <td colSpan="6">No patient records yet.</td>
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
