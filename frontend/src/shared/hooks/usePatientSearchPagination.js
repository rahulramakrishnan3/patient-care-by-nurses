import { useEffect, useMemo, useState } from "react";

export function usePatientSearchPagination(patients, pageSize, searchPatients) {
  const [searchTerm, setSearchTerm] = useState("");
  const [status, setStatus] = useState("all");
  const [riskLevel, setRiskLevel] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [requestedPage, setRequestedPage] = useState(1);
  const [remotePatients, setRemotePatients] = useState([]);
  const [isSearchPending, setIsSearchPending] = useState(false);
  const [searchError, setSearchError] = useState("");

  const hasRemoteFilters =
    Boolean(searchTerm.trim()) ||
    status !== "all" ||
    riskLevel !== "all" ||
    sortBy !== "name" ||
    sortOrder !== "asc";

  useEffect(() => {
    if (!hasRemoteFilters) return undefined;

    let active = true;
    const timeout = window.setTimeout(() => {
      setIsSearchPending(true);
      setSearchError("");
      searchPatients({
        q: searchTerm.trim(),
        riskLevel: riskLevel === "all" ? undefined : riskLevel,
        sortBy,
        sortOrder,
        status: status === "all" ? undefined : status,
      })
        .then((results) => {
          if (active) {
            setRemotePatients(results);
            setSearchError("");
          }
        })
        .catch((error) => {
          if (active) {
            setRemotePatients([]);
            setSearchError(error.message);
          }
        })
        .finally(() => {
          if (active) setIsSearchPending(false);
        });
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [
    hasRemoteFilters,
    patients,
    riskLevel,
    searchPatients,
    searchTerm,
    sortBy,
    sortOrder,
    status,
  ]);

  const filteredPatients = useMemo(
    () => (hasRemoteFilters ? remotePatients : patients),
    [hasRemoteFilters, patients, remotePatients],
  );

  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / pageSize));
  const currentPage = Math.min(requestedPage, totalPages);
  const startIndex = (currentPage - 1) * pageSize;

  return {
    currentPage,
    filteredPatients,
    isSearching: hasRemoteFilters && isSearchPending,
    onSearchChange(event) {
      setSearchTerm(event.target.value);
      setRequestedPage(1);
    },
    onRiskLevelChange(event) {
      setRiskLevel(event.target.value);
      setRequestedPage(1);
    },
    onSortByChange(event) {
      setSortBy(event.target.value);
      setRequestedPage(1);
    },
    onSortOrderChange(event) {
      setSortOrder(event.target.value);
      setRequestedPage(1);
    },
    onStatusChange(event) {
      setStatus(event.target.value);
      setRequestedPage(1);
    },
    pagePatients: filteredPatients.slice(startIndex, startIndex + pageSize),
    pageSize,
    riskLevel,
    searchError: hasRemoteFilters ? searchError : "",
    searchTerm,
    sortBy,
    sortOrder,
    status,
    setPage: setRequestedPage,
    totalPages,
  };
}
