const SEARCHABLE_FIELDS = [
  "name",
  "room",
  "condition",
  "diagnosis",
  "assignedNurse",
  "attendingDoctor",
  "status",
  "riskLevel",
];

const PATIENT_STATUSES = ["Stable", "Needs review", "Critical"];
const RISK_LEVELS = ["Low", "Moderate", "High"];
const SORT_FIELDS = ["name", "room", "riskLevel", "status", "createdAt", "updatedAt"];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function buildPatientQueryOptions(params, user) {
  const search = params.q ?? "";
  const status = params.status;
  const riskLevel = params.riskLevel;
  const sortBy = params.sortBy ?? "name";
  const sortOrder = params.sortOrder ?? "asc";

  if (typeof search !== "string" || search.length > 100) {
    return { error: "Search must be a string of at most 100 characters." };
  }

  if (status !== undefined && !PATIENT_STATUSES.includes(status)) {
    return { error: "Invalid patient status filter." };
  }

  if (riskLevel !== undefined && !RISK_LEVELS.includes(riskLevel)) {
    return { error: "Invalid patient risk filter." };
  }

  if (typeof sortBy !== "string" || !SORT_FIELDS.includes(sortBy)) {
    return { error: "Invalid patient sort field." };
  }

  if (!["asc", "desc"].includes(sortOrder)) {
    return { error: "Sort order must be 'asc' or 'desc'." };
  }

  const query = {};
  if (user.role === "Nurse") {
    query.assignedNurse = user.name;
  }
  if (status) query.status = status;
  if (riskLevel) query.riskLevel = riskLevel;

  const normalizedSearch = search.trim();
  if (normalizedSearch) {
    const expression = new RegExp(escapeRegex(normalizedSearch), "i");
    query.$or = SEARCHABLE_FIELDS.map((field) => ({
      [field]: expression,
    }));
  }

  return {
    query,
    sort: {
      [sortBy]: sortOrder === "asc" ? 1 : -1,
      _id: 1,
    },
  };
}
