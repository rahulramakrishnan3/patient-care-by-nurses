import { useMemo, useState } from "react";

export function usePatientSearchPagination(patients, pageSize) {
  const [searchTerm, setSearchTerm] = useState("");
  const [requestedPage, setRequestedPage] = useState(1);

  const filteredPatients = useMemo(() => {
    const query = searchTerm.trim().toLocaleLowerCase();
    if (!query) return patients;

    return patients.filter((patient) =>
      [
        patient.name,
        patient.room,
        patient.condition,
        patient.diagnosis,
        patient.assignedNurse,
        patient.attendingDoctor,
        patient.status,
        patient.riskLevel,
      ]
        .join(" ")
        .toLocaleLowerCase()
        .includes(query),
    );
  }, [patients, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / pageSize));
  const currentPage = Math.min(requestedPage, totalPages);
  const startIndex = (currentPage - 1) * pageSize;

  return {
    currentPage,
    filteredPatients,
    onSearchChange(event) {
      setSearchTerm(event.target.value);
      setRequestedPage(1);
    },
    pagePatients: filteredPatients.slice(startIndex, startIndex + pageSize),
    pageSize,
    searchTerm,
    setPage: setRequestedPage,
    totalPages,
  };
}
