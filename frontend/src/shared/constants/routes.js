import { ROLES } from "./roles.js";

export const ROUTES = {
  login: "/login",
  signup: "/signup",
  dashboard: "/dashboard",
  patients: "/patients",
  patientDetail: (patientId) => `/patients/${encodeURIComponent(patientId)}`,
  logEntry: "/logs/new",
  history: "/history",
  supplies: "/supplies",
};

export const NAV_ITEMS = [
  {
    icon: "D",
    label: "Dashboard",
    path: ROUTES.dashboard,
    roles: [ROLES.DOCTOR, ROLES.NURSE],
  },
  {
    icon: "P",
    label: "Patients",
    path: ROUTES.patients,
    roles: [ROLES.DOCTOR],
  },
  {
    icon: "L",
    label: "Care log",
    path: ROUTES.logEntry,
    roles: [ROLES.DOCTOR, ROLES.NURSE],
  },
  {
    icon: "H",
    label: "History",
    path: ROUTES.history,
    roles: [ROLES.DOCTOR, ROLES.NURSE],
  },
  {
    icon: "S",
    label: "Care supplies",
    path: ROUTES.supplies,
    roles: [ROLES.DOCTOR, ROLES.NURSE],
  },
];
