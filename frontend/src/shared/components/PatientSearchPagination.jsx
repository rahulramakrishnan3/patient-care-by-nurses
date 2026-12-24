function PatientSearchPagination({
  currentPage,
  isSearching,
  onPageChange,
  onSearchChange,
  onRiskLevelChange,
  onSortByChange,
  onSortOrderChange,
  onStatusChange,
  pageSize,
  riskLevel,
  searchError,
  searchTerm,
  sortBy,
  sortOrder,
  status,
  totalPages,
  totalResults,
}) {
  const firstResult = totalResults ? (currentPage - 1) * pageSize + 1 : 0;
  const lastResult = Math.min(currentPage * pageSize, totalResults);

  return (
    <div className="patient-list-controls">
      <label className="patient-list-controls__search">
        Search patients
        <input
          aria-label="Search patients"
          onChange={onSearchChange}
          placeholder="Name, room, diagnosis, nurse..."
          type="search"
          value={searchTerm}
        />
      </label>
      <div className="patient-list-controls__filters">
        <label>
          Status
          <select onChange={onStatusChange} value={status}>
            <option value="all">All statuses</option>
            <option value="Stable">Stable</option>
            <option value="Needs review">Needs review</option>
            <option value="Critical">Critical</option>
          </select>
        </label>
        <label>
          Risk
          <select onChange={onRiskLevelChange} value={riskLevel}>
            <option value="all">All risk levels</option>
            <option value="Low">Low</option>
            <option value="Moderate">Moderate</option>
            <option value="High">High</option>
          </select>
        </label>
        <label>
          Sort by
          <select onChange={onSortByChange} value={sortBy}>
            <option value="name">Name</option>
            <option value="room">Room</option>
            <option value="riskLevel">Risk level</option>
            <option value="status">Status</option>
            <option value="updatedAt">Recently updated</option>
          </select>
        </label>
        <label>
          Order
          <select onChange={onSortOrderChange} value={sortOrder}>
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </label>
      </div>
      {isSearching ? (
        <p aria-live="polite" className="form-hint">
          Searching patients...
        </p>
      ) : null}
      {searchError ? (
        <p className="form-error" role="alert">
          {searchError}
        </p>
      ) : null}
      <div className="patient-list-controls__footer">
        <p aria-live="polite">
          Showing {firstResult}-{lastResult} of {totalResults} patients
        </p>
        {totalPages > 1 ? (
          <nav aria-label="Patient list pages" className="pagination">
            <button
              className="button button--secondary"
              disabled={isSearching || currentPage === 1}
              onClick={() => onPageChange(currentPage - 1)}
              type="button"
            >
              Previous
            </button>
            <span>
              Page {currentPage} of {totalPages}
            </span>
            <button
              className="button button--secondary"
              disabled={isSearching || currentPage === totalPages}
              onClick={() => onPageChange(currentPage + 1)}
              type="button"
            >
              Next
            </button>
          </nav>
        ) : null}
      </div>
    </div>
  );
}

export default PatientSearchPagination;
