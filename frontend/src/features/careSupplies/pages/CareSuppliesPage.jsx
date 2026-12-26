import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useCareData } from "../../careLogs/useCareData.js";
import { apiRequest } from "../../../shared/services/api.js";
import PageHeader from "../../../shared/components/PageHeader.jsx";
import { ROUTES } from "../../../shared/constants/routes.js";
import {
  addSupply,
  clearSupplyBasket,
  removeSupply,
  selectSupplyBasket,
  setSupplyPatient,
  setSupplyQuantity,
} from "../careSuppliesSlice.js";

function CareSuppliesPage() {
  const dispatch = useDispatch();
  const basket = useSelector(selectSupplyBasket);
  const { patients } = useCareData();
  const [supplies, setSupplies] = useState([]);
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [consentConfirmedFor, setConsentConfirmedFor] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.all([apiRequest("/supplies/catalog"), apiRequest("/supplies/requests")])
      .then(([catalogResult, requestResult]) => {
        if (!active) return;
        setSupplies(catalogResult.supplies);
        setRequests(requestResult.requests);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!basket.patientId && patients.length) {
      dispatch(setSupplyPatient(patients[0].id));
    }
  }, [basket.patientId, dispatch, patients]);

  const supplyById = useMemo(
    () => new Map(supplies.map((supply) => [supply.id, supply])),
    [supplies],
  );
  const basketTotal = basket.items.reduce((total, item) => total + item.quantity, 0);
  const basketAmount = basket.items.reduce((total, item) => {
    const supply = supplyById.get(item.supplyId);
    return total + (supply ? supply.unitPrice * item.quantity : 0);
  }, 0);

  const handleDecision = async (request, decision) => {
    setError("");
    setMessage("");
    const patientConsent = consentConfirmedFor.includes(request.id);
    if (decision === "Accepted" && !patientConsent) {
      setError("Confirm that the patient or authorized representative agreed before accepting.");
      return;
    }
    try {
      const { request: updatedRequest } = await apiRequest(
        `/supplies/requests/${encodeURIComponent(request.id)}`,
        {
          body: JSON.stringify({
            decision,
            patientConsent: decision === "Accepted" && patientConsent,
          }),
          method: "PATCH",
        },
      );
      setRequests((current) => current.map((entry) =>
        entry.id === updatedRequest.id ? updatedRequest : entry,
      ));
      setConsentConfirmedFor((current) => current.filter((id) => id !== request.id));
      setMessage(decision === "Accepted"
        ? `Request accepted. ${updatedRequest.patient.name}'s profile now includes the supplies and estimated bill.`
        : "Supply request declined.");
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const handleSubmitRequest = async () => {
    setError("");
    setMessage("");
    if (!basket.patientId) {
      setError("Choose a patient for this supply request.");
      return;
    }
    if (!basket.items.length) {
      setError("Add at least one supply to the basket.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { request } = await apiRequest("/supplies/requests", {
        body: JSON.stringify({ patientId: basket.patientId, items: basket.items }),
        method: "POST",
      });
      setRequests((current) => [request, ...current]);
      dispatch(clearSupplyBasket());
      setMessage(`Supply request for ${request.patient.name} was submitted.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="empty-state" role="status"><p>Loading care supplies...</p></div>;
  }

  return (
    <div className="page-stack">
      <PageHeader
        description="Build and submit a care-supply request for an assigned patient."
        eyebrow="Ward supplies"
        title="Care supplies"
      />

      {message ? <p className="success-banner" role="status">{message}</p> : null}
      {error ? <p className="form-error" role="alert">{error}</p> : null}

      <section className="supplies-layout" aria-label="Care supply catalogue and basket">
        <div className="section-block">
          <div className="section-block__header">
            <h2>Supply catalogue</h2>
            <span className="form-hint">Select items to add them to your basket.</span>
          </div>
          <div className="supply-catalogue">
            {supplies.map((supply) => (
              <article className="supply-card" key={supply.id}>
                <div>
                  <p className="eyebrow">{supply.category}</p>
                  <h3>{supply.name}</h3>
                  <p>{supply.description}</p>
                  <span>Unit: {supply.unit}</span>
                  <strong>{formatCurrency(supply.unitPrice)} per {supply.unit} (estimate)</strong>
                </div>
                <button
                  className="button button--secondary"
                  onClick={() => dispatch(addSupply({ supplyId: supply.id }))}
                  type="button"
                >
                  Add to basket
                </button>
              </article>
            ))}
          </div>
        </div>

        <aside className="supply-basket panel" aria-labelledby="supply-basket-title">
          <div className="section-block__header">
            <h2 id="supply-basket-title">Request basket</h2>
            <span className="badge badge--stable">{basketTotal} items</span>
          </div>

          <label>
            Patient
            <select
              onChange={(event) => dispatch(setSupplyPatient(event.target.value))}
              value={basket.patientId}
            >
              <option value="">Choose a patient</option>
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.name} - Room {patient.room}
                </option>
              ))}
            </select>
          </label>

          {basket.items.length ? (
            <ul className="supply-basket__list">
              {basket.items.map((item) => {
                const supply = supplyById.get(item.supplyId);
                if (!supply) return null;
                return (
                  <li className="supply-basket__item" key={item.supplyId}>
                    <div>
                      <strong>{supply.name}</strong>
                      <span>{supply.unit}</span>
                    </div>
                    <input
                      aria-label={`${supply.name} quantity`}
                      max="100"
                      min="1"
                      onChange={(event) => dispatch(setSupplyQuantity({
                        quantity: Number(event.target.value),
                        supplyId: item.supplyId,
                      }))}
                      type="number"
                      value={item.quantity}
                    />
                    <button
                      aria-label={`Remove ${supply.name}`}
                      className="button button--ghost"
                      onClick={() => dispatch(removeSupply(item.supplyId))}
                      type="button"
                    >
                      Remove
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="form-hint">Your basket is empty.</p>
          )}

          <p className="supply-basket__total">
            Estimated bill total: <strong>{formatCurrency(basketAmount)}</strong>
          </p>

          <button
            className="button button--primary"
            disabled={isSubmitting || !basket.items.length || !patients.length}
            onClick={handleSubmitRequest}
            type="button"
          >
            {isSubmitting ? "Submitting..." : "Submit supply request"}
          </button>
        </aside>
      </section>

      <section className="section-block">
        <div className="section-block__header"><h2>Recent requests</h2></div>
        {requests.length ? (
          <ul className="supply-request-list">
            {requests.map((request) => (
              <li className="supply-request-card" key={request.id}>
                <div>
                  {request.patient?.id ? (
                    <a href={`#${ROUTES.patientDetail(request.patient.id)}`}>
                      {request.patient.name}
                    </a>
                  ) : <strong>Patient record</strong>}
                  <span>
                    {request.patient?.room ? `Room ${request.patient.room} | ` : ""}
                    {`Requested by ${request.requestedBy?.name || request.requester?.name || "staff"} | `}
                    {new Date(request.createdAt).toLocaleString()}
                  </span>
                </div>
                <span className={`badge ${request.status === "Accepted"
                  ? "badge--stable"
                  : request.status === "Declined" ? "badge--critical" : "badge--needs-review"}`}>
                  {request.status}
                </span>
                <p className="supply-request-card__total">
                  Estimated bill: <strong>{formatCurrency(request.totalAmount)}</strong>
                </p>
                <ul>
                  {request.items.map((item) => (
                    <li key={item.supplyId}>
                      {item.name} x {item.quantity} {item.unit} - {formatCurrency(item.unitPrice * item.quantity)}
                    </li>
                  ))}
                </ul>
                {request.status === "Pending" ? (
                  <div className="supply-request-card__decision">
                    <label className="checkbox-field">
                      <input
                        checked={consentConfirmedFor.includes(request.id)}
                        onChange={(event) => setConsentConfirmedFor((current) => (
                          event.target.checked
                            ? [...current, request.id]
                            : current.filter((id) => id !== request.id)
                        ))}
                        type="checkbox"
                      />
                      I asked the patient or authorized representative and they agreed to these supplies and estimated amount.
                    </label>
                    <div className="supply-request-card__actions">
                      <button
                        className="button button--primary"
                        disabled={!consentConfirmedFor.includes(request.id)}
                        onClick={() => handleDecision(request, "Accepted")}
                        type="button"
                      >
                        Accept with consent
                      </button>
                      <button
                        className="button button--secondary"
                        onClick={() => handleDecision(request, "Declined")}
                        type="button"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="supply-request-card__decision-note">
                    {request.status} by {request.decisionBy?.name || "staff"}
                    {request.decidedAt ? ` on ${new Date(request.decidedAt).toLocaleString()}` : ""}
                    {request.consentConfirmed ? " | Patient consent recorded" : ""}
                  </p>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty-state empty-state--small"><p>No supply requests yet.</p></div>
        )}
      </section>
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

export default CareSuppliesPage;
