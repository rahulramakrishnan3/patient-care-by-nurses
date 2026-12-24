import { useAuth } from "../../auth/useAuth.js";
import CareLogTimeline from "../../careLogs/components/CareLogTimeline.jsx";
import { useCareData } from "../../careLogs/useCareData.js";
import PageHeader from "../../../shared/components/PageHeader.jsx";
import RoleGate from "../../../shared/components/RoleGate.jsx";
import StatCard from "../../../shared/components/StatCard.jsx";
import { ROLES } from "../../../shared/constants/roles.js";
import { ROUTES } from "../../../shared/constants/routes.js";
import { isSameDay } from "../../../shared/utils/date.js";
import PatientSearchPagination from "../../../shared/components/PatientSearchPagination.jsx";
import { usePatientSearchPagination } from "../../../shared/hooks/usePatientSearchPagination.js";
import PatientCard from "../components/PatientCard.jsx";

function PatientDashboard() {
  const { user } = useAuth();
  const {
    careLogs,
    getVisiblePatients,
    isLoading,
    loadError,
    patients,
    searchPatients,
  } = useCareData();
  const visiblePatients = getVisiblePatients(user);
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
  } = usePatientSearchPagination(visiblePatients, 6, searchPatients);
  const todayLogs = careLogs.filter((log) => isSameDay(log.recordedAt));
  const reviewCount = careLogs.filter((log) => log.followUpNeeded).length;
  const highRiskCount = patients.filter(
    (patient) =>
      patient.riskLevel === "High" ||
      patient.status === "Critical" ||
      patient.status === "Needs review",
  ).length;
  const recentLogs = careLogs.slice(0, 4);

  return (
    <div className="page-stack">
      <PageHeader
        actions={
          <RoleGate
            allowedRoles={[ROLES.DOCTOR]}
            fallback={
              <a className="button button--primary" href={`#${ROUTES.logEntry}`}>
                New care log
              </a>
            }
          >
            <a className="button button--primary" href={`#${ROUTES.patients}`}>
              Add patient
            </a>
          </RoleGate>
        }
        description="Monitor vitals, care activity, and follow-ups from one ward view."
        eyebrow={user.role}
        title="Patient dashboard"
      />

      {isLoading ? (
        <div className="empty-state" role="status">
          <p>Loading patient and care data...</p>
        </div>
      ) : loadError ? (
        <div className="empty-state" role="alert">
          <h2>Patient data is unavailable</h2>
          <p>{loadError}</p>
        </div>
      ) : (
        <>
          <section className="stats-grid" aria-label="Care summary">
            <StatCard label="Active patients" value={visiblePatients.length} />
            <StatCard label="Logs today" tone="success" value={todayLogs.length} />
            <StatCard label="Needs review" tone="warning" value={reviewCount} />
            <StatCard label="High risk" tone="danger" value={highRiskCount} />
          </section>

          <section className="content-grid">
            <div className="section-block">
              <div className="section-block__header">
                <h2>
                  {user.role === ROLES.DOCTOR ? "Ward patients" : "Shift patients"}
                </h2>
                <a href={`#${ROUTES.history}`}>History</a>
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
              <div className="patient-grid">
                {isSearching ? (
                  <div className="empty-state empty-state--small" role="status">
                    <p>Searching patients...</p>
                  </div>
                ) : searchError ? null : pagePatients.length ? (
                  pagePatients.map((patient) => (
                    <PatientCard key={patient.id} patient={patient} />
                  ))
                ) : visiblePatients.length ? (
                  <div className="empty-state empty-state--small">
                    <h2>No matching patients</h2>
                    <p>Try a different name, room, diagnosis, or nurse.</p>
                  </div>
                ) : (
                  <div className="empty-state empty-state--small">
                    <h2>No patients yet</h2>
                    <p>Patient records will appear here after they are added.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="section-block">
              <div className="section-block__header">
                <h2>Recent activity</h2>
                <a href={`#${ROUTES.logEntry}`}>Log care</a>
              </div>
              <CareLogTimeline compact logs={recentLogs} />
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default PatientDashboard;
