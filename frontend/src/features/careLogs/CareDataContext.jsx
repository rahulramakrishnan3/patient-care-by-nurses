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
    isLoading: false,
    loadError: "",
    patients: [],
    token: null,
  });

  useEffect(() => {
    if (!token) {
      setData({
        careLogs: [],
        error: "",
        isLoading: false,
        loadError: "",
        patients: [],
        token: null,
      });
      return undefined;
    }

    let active = true;
    Promise.all([apiRequest("/patients"), apiRequest("/care-logs")])
      .then(([patientData, careLogData]) => {
        if (active) {
          setData({
            careLogs: sortByRecordedAt(careLogData.careLogs),
            error: "",
            isLoading: false,
            loadError: "",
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
            isLoading: false,
            loadError: requestError.message,
            patients: current.token === token ? current.patients : [],
            token,
          }));
        }
      });

    return () => {
      active = false;
    };
  }, [token]);

  const { patients, careLogs, error, isLoading, loadError } = useMemo(
    () =>
      data.token === token
        ? data
        : {
            careLogs: [],
            error: "",
            isLoading: Boolean(token),
            loadError: "",
            patients: [],
          },
    [data, token],
  );

  const searchPatients = useCallback(async (filters) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.set(key, value);
      }
    });

    const query = params.toString();
    const { patients: results } = await apiRequest(
      `/patients${query ? `?${query}` : ""}`,
    );
    return results;
  }, []);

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

  const deletePatient = useCallback(async (patientId) => {
    try {
      await apiRequest(`/patients/${encodeURIComponent(patientId)}`, {
        method: "DELETE",
      });
      setData((current) => ({
        ...current,
        careLogs: current.careLogs.filter((log) => log.patientId !== patientId),
        error: "",
        patients: current.patients.filter((patient) => patient.id !== patientId),
      }));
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
      deletePatient,
      error,
      getPatientById,
      getVisiblePatients,
      isLoading,
      loadError,
      patients,
      searchPatients,
      updatePatient,
    }),
    [
      addCareLog,
      addPatient,
      careLogs,
      deletePatient,
      error,
      getPatientById,
      getVisiblePatients,
      isLoading,
      loadError,
      patients,
      searchPatients,
      updatePatient,
    ],
  );

  return (
    <CareDataContext.Provider value={value}>
      {children}
    </CareDataContext.Provider>
  );
}
