import { useCallback, useEffect, useMemo, useState } from "react";
import { ROLES } from "../../shared/constants/roles.js";
import { apiRequest } from "../../shared/services/api.js";
import { CareDataContext } from "./careDataContext.js";
import { useAuth } from "../auth/useAuth.js";

function sortByRecordedAt(logs) {
  return [...logs].sort(
    (left, right) => new Date(right.recordedAt) - new Date(left.recordedAt),
  );
}

export function CareDataProvider({ children }) {
  const { token } = useAuth();
  const [data, setData] = useState({
    careLogs: [],
    error: "",
    patients: [],
    token: null,
  });

  useEffect(() => {
    if (!token) return undefined;

    let active = true;
    Promise.all([apiRequest("/patients"), apiRequest("/care-logs")])
      .then(([patientData, careLogData]) => {
        if (active) {
          setData({
            careLogs: sortByRecordedAt(careLogData.careLogs),
            error: "",
            patients: patientData.patients,
            token,
          });
        }
      })
      .catch((requestError) => {
        if (active) {
          setData((current) => ({
            careLogs: current.token === token ? current.careLogs : [],
            error: requestError.message,
            patients: current.token === token ? current.patients : [],
            token,
          }));
        }
      });

    return () => {
      active = false;
    };
  }, [token]);

  const { patients, careLogs, error } = useMemo(
    () =>
      data.token === token
        ? data
        : { careLogs: [], error: "", patients: [] },
    [data, token],
  );

  const addPatient = useCallback(async (payload) => {
    try {
      const { patient } = await apiRequest("/patients", {
        body: JSON.stringify({ ...payload, age: Number(payload.age) }),
        method: "POST",
      });
      setData((current) => ({
        ...current,
        error: "",
        patients: [patient, ...current.patients],
      }));
      return patient;
    } catch (requestError) {
      setData((current) => ({ ...current, error: requestError.message }));
      throw requestError;
    }
  }, []);

  const addCareLog = useCallback(async (payload) => {
    try {
      const { careLog } = await apiRequest("/care-logs", {
        body: JSON.stringify(payload),
        method: "POST",
      });
      setData((current) => ({
        ...current,
        careLogs: sortByRecordedAt([careLog, ...current.careLogs]),
        error: "",
        patients: current.patients.map((patient) =>
          patient.id === careLog.patientId
            ? {
                ...patient,
                lastVitals: careLog.vitals,
                status: careLog.alertLevel,
              }
            : patient,
        ),
      }));
      return careLog;
    } catch (requestError) {
      setData((current) => ({ ...current, error: requestError.message }));
      throw requestError;
    }
  }, []);

  const updatePatient = useCallback(async (patientId, payload) => {
    try {
      const { patient } = await apiRequest(`/patients/${encodeURIComponent(patientId)}`, {
        body: JSON.stringify({ ...payload, age: Number(payload.age) }),
        method: "PATCH",
      });
      setData((current) => ({
        ...current,
        error: "",
        patients: current.patients.map((item) =>
          item.id === patient.id ? patient : item,
        ),
      }));
      return patient;
    } catch (requestError) {
      setData((current) => ({ ...current, error: requestError.message }));
      throw requestError;
    }
  }, []);

  const getPatientById = useCallback(
    (patientId) => patients.find((patient) => patient.id === patientId),
    [patients],
  );

  const getVisiblePatients = useCallback(
    (user) => {
      if (!user || user.role === ROLES.DOCTOR) {
        return patients;
      }

      return patients.filter((patient) => patient.assignedNurse === user.name);
    },
    [patients],
  );

  const value = useMemo(
    () => ({
      addCareLog,
      addPatient,
      careLogs,
      error,
      getPatientById,
      getVisiblePatients,
      patients,
      updatePatient,
    }),
    [
      addCareLog,
      addPatient,
      careLogs,
      error,
      getPatientById,
      getVisiblePatients,
      patients,
      updatePatient,
    ],
  );

  return (
    <CareDataContext.Provider value={value}>
      {children}
    </CareDataContext.Provider>
  );
}
