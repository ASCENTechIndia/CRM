import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import { useLanguage } from "../../../../Context/LanguageProvider";
import { useLoader } from "../../../../Context/LoaderContext";
import { getCorporatorComplaintList } from "../../../../../aiComplaintApi";
import "./FrmCorporatorComplaintAi.css";

const DETAILS_ROUTE = "/corporator/complaint-details";

const FILTERS = ["All", "Overdue", "Critical", "Resolved"];

// Statuses where the deadline no longer applies
const CLOSED_STATUSES = ["Resolved", "Closed", "Rejected"];

const DAY_MS = 24 * 60 * 60 * 1000;

const getResponseData = (response) =>
  response?.data?.data || response?.data || {};

// Complaint is overdue when created_at + estimated_resolution_hours has passed
const isOverdue = (item) => {
  if (CLOSED_STATUSES.includes(item.status)) return false;
  if (item.estimated_resolution_hours == null || !item.created_at) return false;

  const dueTime =
    new Date(item.created_at).getTime() +
    Number(item.estimated_resolution_hours) * 60 * 60 * 1000;

  return Date.now() > dueTime;
};

const getDaysSinceFiled = (item) => {
  if (!item.created_at) return "-";
  return Math.max(
    0,
    Math.floor((Date.now() - new Date(item.created_at).getTime()) / DAY_MS),
  );
};

// "In Progress" -> "in-progress" (used for the badge color class)
const statusSlug = (status = "") => status.toLowerCase().replace(/\s+/g, "-");

const FrmCorporatorComplaintAi = () => {
  const { translate } = useLanguage();
  const { setLoading } = useLoader();
  const navigate = useNavigate();

  // Search box + filter chips
  const [searchText, setSearchText] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // List
  const [complaints, setComplaints] = useState([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const requestRef = useRef(0);

  // Load the list on page load and whenever the filter or the search changes
  useEffect(() => {
    const fetchComplaints = async () => {
      const requestId = ++requestRef.current;

      try {
        setLoading(true);
        setError("");

        const response = await getCorporatorComplaintList({
          status: statusFilter === "All" ? "" : statusFilter,
          search: appliedSearch,
        });
        const data = getResponseData(response);

        // Ignore an older response if the user changed the filter again
        if (requestId !== requestRef.current) return;

        const items = Array.isArray(data.items) ? data.items : [];
        setComplaints(items);
        setTotal(data.total ?? items.length);
      } catch (err) {
        if (requestId !== requestRef.current) return;

        console.error("Failed to load ward complaints:", err);
        setComplaints([]);
        setTotal(0);
        setError(
          err?.response?.data?.message ||
          "Unable to load complaints. Please try again.",
        );
      } finally {
        if (requestId === requestRef.current) {
          setLoading(false);
          setSubmitted(true);
        }
      }
    };

    fetchComplaints();
  }, [statusFilter, appliedSearch]);

  const handleSearch = () => setAppliedSearch(searchText.trim());

  // Route is empty for now, so clicking a complaint does nothing yet
  const openComplaint = (item) => {
    if (!DETAILS_ROUTE) return;
    navigate(DETAILS_ROUTE, { state: { complaint: item } });
  };

  return (
    <div className="main">
      <Header />
      <Navbar />
      <div className="form-container">
        {/* ---------- Title ---------- */}
        <div className="cw-head">
          <div className="cw-head-row">
            <div>
              <h3 className="cw-title">{translate("Ward Complaints")}</h3>
              <p className="cw-subtitle">
                {translate(
                  "Search by complaint ID, the citizen's registered 10-digit mobile number, or a locality name."
                )}
              </p>
            </div>

            <button
              type="button"
              className="cw-dashboard-btn"
              onClick={() => navigate("/corporator/overview")}
            >
              <i className="bi bi-speedometer2 me-2"></i>
              {translate("Dashboard")}
            </button>
          </div>
        </div>

        {/* ---------- Search ---------- */}
        <div className="cw-search-row">
          <input
            type="text"
            className="form-control"
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              // Clearing the box shows the full list again
              if (!e.target.value.trim()) setAppliedSearch("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSearch();
              }
            }}
            placeholder={translate(
              "e.g. CMP-2026-00123, 98XXXXXXXX or Professor Colony",
            )}
          />
          <SaveButton
            type="button"
            text={translate("Search")}
            style={{ width: "100px" }}
            onClick={handleSearch}
          />
        </div>

        {/* ---------- Filter chips + count ---------- */}
        <div className="cw-filter-row">
          <div className="cw-chips">
            {FILTERS.map((filter) => (
              <button
                type="button"
                key={filter}
                className={`cw-chip ${statusFilter === filter ? "cw-chip-active" : ""
                  }`}
                onClick={() => setStatusFilter(filter)}
              >
                {translate(filter)}
              </button>
            ))}
          </div>
          <span className="cw-count">
            {total} {translate("complaints")}
          </span>
        </div>

        {/* ---------- List ---------- */}
        {error && <div className="cw-alert-error">{error}</div>}

        {submitted && !error && complaints.length === 0 ? (
          <p className="cw-empty">{translate("No data Found.")}</p>
        ) : complaints.length > 0 ? (
          <div className="cw-card">
            {complaints.map((item) => {
              const overdue = isOverdue(item);

              return (
                <div
                  className="cw-item"
                  key={item.id || item.complaint_id}
                  tabIndex={0}
                  onClick={() => openComplaint(item)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") openComplaint(item);
                  }}
                >
                  <div className="cw-item-main">
                    <div className="cw-item-top">
                      <span className="cw-id">{item.complaint_id}</span>
                      <span
                        className={`cw-badge cw-status-${statusSlug(item.status)}`}
                      >
                        {item.status}
                      </span>
                      {overdue && (
                        <span className="cw-badge cw-badge-overdue">
                          {translate("Overdue")}
                        </span>
                      )}
                      {item.priority === "Critical" && (
                        <span className="cw-badge cw-badge-critical">
                          {translate("Critical")}
                        </span>
                      )}
                    </div>

                    <div className="cw-item-title">
                      {item.sub_category || item.parent_category}
                    </div>
                    <div className="cw-item-meta">
                      {item.department} · {item.address}
                    </div>
                    <div className="cw-item-citizen">
                      {item.citizen_name} · {item.mobile_number}
                    </div>
                  </div>

                  <div className="cw-days">
                    <div className="cw-days-value">
                      {getDaysSinceFiled(item)}
                    </div>
                    <div className="cw-days-label">
                      {translate("days since filed")}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default FrmCorporatorComplaintAi;
