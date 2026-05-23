import { useCallback, useMemo, useState } from "react";
import { ROLES } from "../../shared/constants/roles.js";
import { createId } from "../../shared/utils/id.js";
import { CareDataContext } from "./careDataContext.js";

const PATIENTS_KEY = "patient-care-patients";
const CARE_LOGS_KEY = "patient-care-logs";
const LEGACY_PATIENT_IDS = new Set([
  "patient-1001",
  "patient-1002",
  "patient-1003",
]);
const LEGACY_CARE_LOG_IDS = new Set(["log-2001", "log-2002", "log-2003"]);

function readJson(key, fallback) {
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function readStoredCollection(key, legacyIds) {
  const records = readJson(key, []);
  const dynamicRecords = records.filter((record) => !legacyIds.has(record.id));

  if (dynamicRecords.length !== records.length) {
    writeJson(key, dynamicRecords);
  }

  return dynamicRecords;
}

function sortByRecordedAt(logs) {
  return [...logs].sort(
    (left, right) => new Date(right.recordedAt) - new Date(left.recordedAt),
  );
}

export function CareDataProvider({ children }) {
  const [patients, setPatients] = useState(() =>
    readStoredCollection(PATIENTS_KEY, LEGACY_PATIENT_IDS),
  );
  const [careLogs, setCareLogs] = useState(() =>
    sortByRecordedAt(readStoredCollection(CARE_LOGS_KEY, LEGACY_CARE_LOG_IDS)),
  );

  const persistPatients = useCallback((updater) => {
    setPatients((current) => {
      const next = typeof updater === "function" ? updater(current) : updater;
      writeJson(PATIENTS_KEY, next);
      return next;
    });
  }, []);

  const persistCareLogs = useCallback((updater) => {
    setCareLogs((current) => {
      const next = sortByRecordedAt(
        typeof updater === "function" ? updater(current) : updater,
      );
      writeJson(CARE_LOGS_KEY, next);
      return next;
    });
  }, []);

  const addPatient = useCallback(
    (payload) => {
      const patient = {
        ...payload,
        age: Number(payload.age),
        id: createId("patient"),
        lastVitals: {
          bloodPressure: "Not logged",
          oxygen: "Not logged",
          pulse: "Not logged",
          temperature: "Not logged",
        },
      };

      persistPatients((current) => [patient, ...current]);
      return patient;
    },
    [persistPatients],
  );

  const addCareLog = useCallback(
    (payload, author) => {
      const log = {
        ...payload,
        authorName: author.name,
        authorRole: author.role,
        createdAt: new Date().toISOString(),
        id: createId("log"),
      };

      persistCareLogs((current) => [log, ...current]);
      persistPatients((current) =>
        current.map((patient) =>
          patient.id === log.patientId
            ? {
                ...patient,
                lastVitals: log.vitals,
                status: log.alertLevel,
              }
            : patient,
        ),
      );

      return log;
    },
    [persistCareLogs, persistPatients],
  );

  const getPatientById = useCallback(
    (patientId) => patients.find((patient) => patient.id === patientId),
    [patients],
  );

  const getVisiblePatients = useCallback(
    (user) => {
      if (!user || user.role === ROLES.DOCTOR) {
        return patients;
      }

      const assignedPatients = patients.filter(
        (patient) => patient.assignedNurse === user.name,
      );

      return assignedPatients.length ? assignedPatients : patients;
    },
    [patients],
  );

  const value = useMemo(
    () => ({
      addCareLog,
      addPatient,
      careLogs,
      getPatientById,
      getVisiblePatients,
      patients,
    }),
    [addCareLog, addPatient, careLogs, getPatientById, getVisiblePatients, patients],
  );

  return (
    <CareDataContext.Provider value={value}>
      {children}
    </CareDataContext.Provider>
  );
}
