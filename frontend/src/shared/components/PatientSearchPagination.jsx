function PatientSearchPagination({
  currentPage,
  onPageChange,
  onSearchChange,
  pageSize,
  searchTerm,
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
      <div className="patient-list-controls__footer">
        <p aria-live="polite">
          Showing {firstResult}-{lastResult} of {totalResults} patients
        </p>
        {totalPages > 1 ? (
          <nav aria-label="Patient list pages" className="pagination">
            <button
              className="button button--secondary"
              disabled={currentPage === 1}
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
              disabled={currentPage === totalPages}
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
