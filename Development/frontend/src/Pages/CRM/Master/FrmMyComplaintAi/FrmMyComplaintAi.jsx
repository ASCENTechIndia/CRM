import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import { useLanguage } from "../../../../Context/LanguageProvider";
import { useLoader } from "../../../../Context/LoaderContext";
import { getMyComplaintsList } from "../../../../../aiComplaintApi";
import "./FrmMyComplaintAi.css";

const PAGE_LIMIT = 10;

// Change these to your real route paths
const ROUTES = {
  newComplaint: "/citizen/FrmComplaintEntry-ai",
  viewDetails: "/citizen/citizen-status-ai",
};

const getResponseData = (response) =>
  response?.data?.data || response?.data || {};

const FrmMyComplaintAi = () => {
  const { translate } = useLanguage();
  const { setLoading } = useLoader();
  const navigate = useNavigate();

  // Search box (filters the loaded list by id / category / description)
  const [searchText, setSearchText] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  // Status filter
  const [statusOptions, setStatusOptions] = useState([
    { value: "All", label: "All" },
    { value: "Open", label: "Open" },
    { value: "Rejected", label: "Rejected" },
    { value: "Assigned", label: "Assigned" },
    { value: "In Progress", label: "In Progress" },
    { value: "Resolved", label: "Resolved" },
  ]);
  const [status, setStatus] = useState("");

  // List + pagination
  const [complaints, setComplaints] = useState([]);
  const [total, setTotal] = useState(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const requestRef = useRef(0);

  // Load the list on page load and whenever the status or page changes
  useEffect(() => {
    const fetchComplaints = async () => {
      const requestId = ++requestRef.current;

      try {
        setLoading(true);
        setError("");

        const response = await getMyComplaintsList({ status }, { page });
        const data = getResponseData(response);

        // Ignore an older response if the user changed page/filter again
        if (requestId !== requestRef.current) return;

        const items = Array.isArray(data)
          ? data
          : data.items || data.complaints || [];

        setComplaints(items);
        setTotal(data.total ?? null);
      } catch (err) {
        if (requestId !== requestRef.current) return;

        console.error("Failed to load my complaints:", err);
        setComplaints([]);
        setTotal(null);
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
  }, [status, page]);

  // Search by complaint id / category / description
  const handleSearch = () => setAppliedSearch(searchText.trim());

  const handleStatusChange = (e) => {
    setStatus(e.target.value);
    setPage(1); // a new filter always starts from page 1
  };

  const handleClearAll = () => {
    setSearchText("");
    setAppliedSearch("");
    setStatus("");
    setPage(1);
  };

  const openComplaint = (item) => {
    navigate(ROUTES.viewDetails, {
      state: { complaintId: item.complaint_id },
    });
  };

  // Show only the complaints that match the search text
  const query = appliedSearch.toLowerCase();
  const visibleComplaints = query
    ? complaints.filter((item) =>
        [item.complaint_id, item.parent_category, item.description]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query)),
      )
    : complaints;

  const hasFilters = Boolean(searchText || appliedSearch || status);

  // Next is enabled while there are more records
  const hasNext =
    total != null
      ? page * PAGE_LIMIT < total
      : complaints.length === PAGE_LIMIT;

  return (
    <div className="main">
      <Header />
      <Navbar />
      <div className="form-container">
        {/* ---------- Title + New Complaint ---------- */}
        <div className="mc-head">
  <h3 className="mc-title">{translate("My Complaints")}</h3>

  <div className="mc-head-actions">
    <SaveButton
      type="button"
      text={translate("Dashboard")}
      style={{ width: "160px" }}
      onClick={() => navigate("/citizen/dashboard-ai")}
    >
      <i className="bi bi-speedometer2 me-2"></i>
      {translate("Dashboard")}
    </SaveButton>

    <SaveButton
      type="button"
      text={translate("New Complaint")}
      style={{ width: "160px" }}
      onClick={() => navigate(ROUTES.newComplaint)}
    />
  </div>
</div>

        {/* ---------- Search + Filter ---------- */}
        <div className="mc-card mc-toolbar">
          <input
            type="text"
            className="form-control mc-search"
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
            placeholder={translate("Search by ID, category, or description...")}
          />
          <SaveButton
            type="button"
            text={translate("Search")}
            style={{ width: "100px" }}
            onClick={handleSearch}
          />

          <div className="mc-filter">
            <span className="mc-filter-label">{translate("Filter")}:</span>
            <select
              className="mc-select"
              value={status}
              onChange={handleStatusChange}
            >
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <SaveButton
            type="button"
            text={translate("Clear all")}
            style={{ width: "100px" }}
            onClick={handleClearAll}
            disabled={!hasFilters}
          />
        </div>

        {/* ---------- List ---------- */}
        {error && <div className="mc-alert-error">{error}</div>}

        {submitted && !error && visibleComplaints.length === 0 ? (
          <p className="mc-empty">{translate("No data Found.")}</p>
        ) : visibleComplaints.length > 0 ? (
          <div className="mc-card mc-list">
            {visibleComplaints.map((item) => (
              <div className="mc-item" key={item.id || item.complaint_id}>
                <div className="mc-item-top">
                  <span className="mc-item-id">{item.complaint_id}</span>
                  {item.ward && <span className="mc-ward">{item.ward}</span>}
                </div>

                <div className="mc-item-category">
                  {item.parent_category || "-"}
                </div>
                <div className="mc-item-desc">{item.description || "-"}</div>

                <div className="mc-item-bottom">
                  <span className="mc-status">{item.status}</span>
                  <SaveButton
                    type="button"
                    text={translate("View Details")}
                    style={{ width: "130px" }}
                    onClick={() => openComplaint(item)}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {/* ---------- Pagination ---------- */}
        <div className="mc-pagination">
          <SaveButton
            type="button"
            text={translate("Previous")}
            style={{ width: "110px" }}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          />
          <span className="mc-page-info">
            {translate("Page")} {page}
          </span>
          <SaveButton
            type="button"
            text={translate("Next")}
            style={{ width: "110px" }}
            onClick={() => setPage((p) => p + 1)}
            disabled={!hasNext}
          />
        </div>
      </div>
    </div>
  );
};

export default FrmMyComplaintAi;
