import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../auth/useAuth.js";
import CareLogForm from "../../careLogs/components/CareLogForm.jsx";
import CareLogTimeline from "../../careLogs/components/CareLogTimeline.jsx";
import { useCareData } from "../../careLogs/useCareData.js";
import { apiRequest } from "../../../shared/services/api.js";
import { StatusBadge } from "../../../shared/components/Badge.jsx";
import FormModal from "../../../shared/components/FormModal.jsx";
import PageHeader from "../../../shared/components/PageHeader.jsx";
import { ROLES } from "../../../shared/constants/roles.js";
import { ROUTES } from "../../../shared/constants/routes.js";
import PatientForm from "../components/PatientForm.jsx";

function PatientDetailPage({ patientId }) {
  const { user, users } = useAuth();
  const { addCareLog, careLogs, updatePatient } = useCareData();
  const [patient, setPatient] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [supplyRequests, setSupplyRequests] = useState([]);
  const [supplyError, setSupplyError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest(`/patients/${encodeURIComponent(patientId)}`)
      .then(({ patient: loadedPatient }) => {
        if (active) {
          setPatient(loadedPatient);
          setIsLoading(false);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message);
          setIsLoading(false);
        }
      });

    apiRequest(`/supplies/patients/${encodeURIComponent(patientId)}/requests`)
      .then(({ requests }) => {
        if (active) setSupplyRequests(requests);
      })
      .catch((requestError) => {
        if (active) setSupplyError(requestError.message);
      });

    return () => {
      active = false;
    };
  }, [patientId]);

  const patientLogs = useMemo(
    () => careLogs.filter((log) => log.patientId === patientId),
    [careLogs, patientId],
  );
  const acceptedSupplyRequests = useMemo(
    () => supplyRequests.filter((request) => request.status === "Accepted"),
    [supplyRequests],
  );
  const acceptedSupplyTotal = acceptedSupplyRequests.reduce(
    (total, request) => total + request.totalAmount,
    0,
  );

  const handleUpdatePatient = async (payload) => {
    setError("");
    try {
      const updatedPatient = await updatePatient(patientId, payload);
      setPatient(updatedPatient);
      setMessage("Patient details updated.");
      setIsEditOpen(false);
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    }
  };

  const handleAddReport = async (payload) => {
    setError("");
    try {
      const careLog = await addCareLog(payload);
      setPatient((current) =>
        current
          ? {
              ...current,
              lastVitals: careLog.vitals,
              status: careLog.alertLevel,
            }
          : current,
      );
      setMessage("New patient report saved.");
      setIsReportOpen(false);
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    }
  };

  if (isLoading) {
    return (
      <div className="empty-state">
        <p>Loading patient details...</p>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="page-stack">
        <PageHeader
          description="The patient may not exist or you may not be assigned to them."
          eyebrow="Patient record"
          title="Patient not found"
        />
        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}
        <a className="button button--secondary" href={`#${ROUTES.dashboard}`}>
          Back to dashboard
        </a>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <PageHeader
        actions={
          <>
            {user.role === ROLES.DOCTOR ? (
              <button
                className="button button--secondary"
                onClick={() => setIsEditOpen(true)}
                type="button"
              >
                Edit details
              </button>
            ) : null}
            <button
              className="button button--primary"
              onClick={() => setIsReportOpen(true)}
              type="button"
            >
              Add new report
            </button>
          </>
        }
        description={`Room ${patient.room} · ${patient.age} years · ${patient.gender}`}
        eyebrow="Patient record"
        title={patient.name}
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

      <section className="section-block">
        <div className="section-block__header">
          <h2>Patient overview</h2>
          <StatusBadge status={patient.status} />
        </div>
        <dl className="patient-vitals">
          <div>
            <dt>Condition</dt>
            <dd>{patient.condition}</dd>
          </div>
          <div>
            <dt>Diagnosis</dt>
            <dd>{patient.diagnosis}</dd>
          </div>
          <div>
            <dt>Risk level</dt>
            <dd>{patient.riskLevel}</dd>
          </div>
          <div>
            <dt>Assigned nurse</dt>
            <dd>{patient.assignedNurse}</dd>
          </div>
          <div>
            <dt>Attending doctor</dt>
            <dd>{patient.attendingDoctor}</dd>
          </div>
        </dl>
        <h3>Latest vitals</h3>
        <dl className="patient-vitals">
          <div>
            <dt>BP</dt>
            <dd>{patient.lastVitals.bloodPressure}</dd>
          </div>
          <div>
            <dt>Pulse</dt>
            <dd>{patient.lastVitals.pulse}</dd>
          </div>
          <div>
            <dt>Temp</dt>
            <dd>{patient.lastVitals.temperature}</dd>
          </div>
          <div>
            <dt>SpO2</dt>
            <dd>{patient.lastVitals.oxygen}</dd>
          </div>
        </dl>
        <h3>Care plan</h3>
        <p>{patient.carePlan}</p>
      </section>

      <section className="section-block">
        <div className="section-block__header">
          <h2>Accepted supplies and bill</h2>
          <a href={`#${ROUTES.supplies}`}>Care supplies</a>
        </div>
        {supplyError ? <p className="form-error" role="alert">{supplyError}</p> : null}
        {acceptedSupplyRequests.length ? (
          <p className="supply-basket__total">
            Accepted supplies total: <strong>{formatCurrency(acceptedSupplyTotal)}</strong>
          </p>
        ) : null}
        {acceptedSupplyRequests.length ? (
          <ul className="supply-request-list">
            {acceptedSupplyRequests.map((request) => (
                <li className="supply-request-card" key={request.id}>
                  <div>
                    <strong>Accepted supply request</strong>
                    <span>
                      {new Date(request.decidedAt || request.createdAt).toLocaleString()}
                      {request.consentObtainedBy ? ` | Consent recorded by ${request.consentObtainedBy}` : ""}
                    </span>
                  </div>
                  <strong>{formatCurrency(request.totalAmount)}</strong>
                  <ul>
                    {request.items.map((item) => (
                      <li key={item.supplyId}>
                        {item.name} x {item.quantity} {item.unit} at {formatCurrency(item.unitPrice)} each
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
          </ul>
        ) : (
          <div className="empty-state empty-state--small">
            <p>No accepted supply requests have been added to this profile.</p>
          </div>
        )}
        <p className="form-hint">Amounts use the demo catalogue estimates and are not a hospital billing statement.</p>
      </section>

      <section className="section-block">
        <div className="section-block__header">
          <h2>Patient reports</h2>
        </div>
        <CareLogTimeline logs={patientLogs} patient={patient} />
      </section>

      <FormModal
        description="Update demographics, diagnosis, assignments, and care plan."
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Edit patient details"
      >
        <PatientForm
          key={`${patient.id}-${users.map((registeredUser) => registeredUser.id).join("-")}`}
          currentUser={user}
          error={error}
          initialPatient={patient}
          isFramed={false}
          onCancel={() => setIsEditOpen(false)}
          onSubmit={handleUpdatePatient}
          submitLabel="Save changes"
          users={users}
        />
      </FormModal>

      <FormModal
        description={`Record new vitals, care activities, and notes for ${patient.name}.`}
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        title="New patient report"
      >
        <CareLogForm
          careLogs={patientLogs}
          error={error}
          isFramed={false}
          onCancel={() => setIsReportOpen(false)}
          onSubmit={handleAddReport}
          patients={[patient]}
        />
      </FormModal>
    </div>
  );
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    currency: "INR",
    maximumFractionDigits: 2,
    style: "currency",
  }).format(amount || 0);
}

export default PatientDetailPage;
