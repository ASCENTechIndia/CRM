import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import Label from "../../../../Components/Label/Label";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import { useLanguage } from "../../../../Context/LanguageProvider";
import { useLoader } from "../../../../Context/LoaderContext";
import {
  getComplaintsFilters,
  getComplaintsQueueList,
  getSemanticSearchData,
} from "../../../../../aiComplaintApi";
import "./FrmComplaintQueue.css";

const getResponseData = (response) =>
  response?.data?.data || response?.data || {};

const EMPTY_FILTERS = { ward: "", department: "", status: "", priority: "" };

// Statuses where the SLA timer no longer applies
const CLOSED_STATUSES = ["Resolved", "Closed", "Rejected"];

const LIMIT = 20; // rows per page in the main list
const SEARCH_PAGE_SIZE = 10; // results per page in the search results
const DETAILS_ROUTE = "/officer/complaint-details";

const formatDuration = (ms) => {
  const totalMinutes = Math.floor(Math.abs(ms) / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes}m`;
};

// Time left (or overdue) based on created_at + estimated_resolution_hours
const getSla = (item) => {
  if (CLOSED_STATUSES.includes(item.status)) return null;
  if (item.estimated_resolution_hours == null || !item.created_at) return null;

  const dueTime =
    new Date(item.created_at).getTime() +
    Number(item.estimated_resolution_hours) * 60 * 60 * 1000;
  const diff = dueTime - Date.now();

  return diff >= 0
    ? { overdue: false, text: formatDuration(diff) }
    : { overdue: true, text: `Overdue by ${formatDuration(diff)}` };
};

// Turns "data: {...}\n\ndata: {...}" (stream text) into an array of objects
const parseSseEvents = (raw) => {
  if (!raw) return [];
  if (typeof raw === "object") return [raw];

  return String(raw)
    .replace(/\r\n/g, "\n")
    .split("\n\n")
    .map((block) =>
      block
        .split("\n")
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice(5).trim())
        .join("\n"),
    )
    .filter(Boolean)
    .map((text) => {
      try {
        return JSON.parse(text);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
};

// Badge color from the legend: 0.8+ green, 0.6+ yellow, below that red
const getScoreClass = (score) =>
  score >= 0.8
    ? "cq-score-high"
    : score >= 0.6
      ? "cq-score-mid"
      : "cq-score-low";

// ---------- Small inline icons ----------
const Svg = ({ children, size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </svg>
);

const MicIcon = () => (
  <Svg size={18}>
    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
    <line x1="12" y1="19" x2="12" y2="23" />
    <line x1="8" y1="23" x2="16" y2="23" />
  </Svg>
);

const ClockIcon = () => (
  <Svg size={12}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </Svg>
);
// ----------------------------------------

const FrmComplaintQueue = () => {
  const { translate } = useLanguage();
  const { setLoading } = useLoader();
  const navigate = useNavigate();

  // Semantic search
  const [searchText, setSearchText] = useState("");
  const [similarity, setSimilarity] = useState(0.4);
  const [searchResults, setSearchResults] = useState([]);
  const [searched, setSearched] = useState(false); // true after the first search
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [searchPage, setSearchPage] = useState(1);

  // Filters
  const [filterOptions, setFilterOptions] = useState({
    wards: [],
    departments: [],
    statuses: [],
    priorities: [],
  });
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  // List
  const [complaints, setComplaints] = useState([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const requestRef = useRef(0);

  // Load the filter dropdown values once on page load
  useEffect(() => {
    const loadFilters = async () => {
      try {
        const response = await getComplaintsFilters();
        const data = getResponseData(response);

        setFilterOptions({
          wards: data.wards || [],
          departments: data.departments || [],
          statuses: data.statuses || [],
          priorities: data.priorities || [],
        });
      } catch (err) {
        console.error("Failed to load filters:", err);
      }
    };

    loadFilters();
  }, []);

  const openComplaint = (item) => {
    navigate(DETAILS_ROUTE, { state: { complaint: item } });
  };

  // Load the list on page load and whenever a filter / page changes
  const fetchComplaints = async () => {
    const requestId = ++requestRef.current;
    const offset = (currentPage - 1) * LIMIT;

    try {
      setLoading(true);
      setError("");

      const response = await getComplaintsQueueList({
        ...filters,
        limit: LIMIT,
        offset,
      });

      const data = getResponseData(response);

      // Ignore older API responses
      if (requestId !== requestRef.current) return;

      setComplaints(Array.isArray(data.items) ? data.items : []);
      setTotal(Number(data.total) || 0);
    } catch (err) {
      if (requestId !== requestRef.current) return;

      console.error("Failed to load complaints:", err);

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

  useEffect(() => {
    fetchComplaints();
  }, [filters, currentPage]);

  const totalPages = Math.ceil(total / LIMIT);

  const handlePrevious = () => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  };

  const handleNext = () => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  };

  const handleFilterChange = (key) => (e) => {
    setCurrentPage(1);
    setFilters((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const removeFilter = (key) => {
    setCurrentPage(1);
    setFilters((prev) => ({ ...prev, [key]: "" }));
  };

  const clearAllFilters = () => {
    setCurrentPage(1);
    setFilters(EMPTY_FILTERS);
  };

  // Dropdown definitions (label, key, options, "all" text)
  const filterFields = [
    {
      key: "ward",
      label: "Ward",
      options: filterOptions.wards,
      all: "All Wards",
    },
    {
      key: "department",
      label: "Department",
      options: filterOptions.departments,
      all: "All Departments",
    },
    {
      key: "status",
      label: "Status",
      options: filterOptions.statuses,
      all: "All Statuses",
    },
    {
      key: "priority",
      label: "Priority",
      options: filterOptions.priorities,
      all: "All Priorities",
    },
  ];

  const activeFilters = filterFields.filter((f) => filters[f.key]);

  // ---------- Semantic search ----------
  const handleSemanticSearch = async () => {
    const query = searchText.trim();

    if (!query) {
      setSearchError("Please enter something to search.");
      return;
    }

    try {
      setSearchLoading(true);
      setSearchError("");

      const res = await getSemanticSearchData({
        query,
        threshold: similarity,
      });
      const events = parseSseEvents(res?.data);

      const errorEvent = events.find((e) => e.status === "error");
      if (errorEvent) {
        throw new Error(errorEvent.message || "Search failed.");
      }

      const complete = events.find((e) => e.status === "complete");
      const results = Array.isArray(complete?.results?.results)
        ? complete.results.results
        : [];

      // Best match first
      setSearchResults([...results].sort((a, b) => b.score - a.score));
      setSearchPage(1);
      setSearched(true);
    } catch (err) {
      console.error("Semantic search error:", err);
      setSearchResults([]);
      setSearched(true);
      setSearchError(err?.message || "Unable to search. Please try again.");
    } finally {
      setSearchLoading(false);
    }
  };

  const clearSearch = () => {
    setSearchText("");
    setSearchResults([]);
    setSearched(false);
    setSearchError("");
    setSearchPage(1);
  };

  // The search result has fewer fields than the list API, so map it to the same names
  const openSearchResult = (r) => {
    navigate(DETAILS_ROUTE, {
      state: {
        complaint: {
          complaint_id: r.complaint_id,
          ward: r.ward,
          status: r.status,
          priority: r.priority,
          parent_category: r.category,
          description: r.original_text,
          address: r.location,
          created_at: r.date,
        },
      },
    });
  };

  // Pagination for the search results
  const searchTotalPages =
    Math.ceil(searchResults.length / SEARCH_PAGE_SIZE) || 1;
  const searchStart = (searchPage - 1) * SEARCH_PAGE_SIZE;
  const pagedResults = searchResults.slice(
    searchStart,
    searchStart + SEARCH_PAGE_SIZE,
  );

  return (
    <div className="main">
      <Header />
      <Navbar />
      <div className="form-container">
        {/* ---------- Page heading + Refresh ---------- */}
        <div className="cq-head">
          <div>
            <h4 className="cq-title">{translate("Complaints Queue")}</h4>
            <p className="cq-subtitle">
              {translate("Live operational feed with AI classification.")}
            </p>
          </div>
          <SaveButton
            type="button"
            text={translate("Refresh Feed")}
            style={{ width: "150px" }}
            onClick={fetchComplaints}
          />
        </div>

        {/* ---------- Semantic search ---------- */}
        <div className="cq-card">
          <Label
            className="label1"
            text={<span>{translate("Semantic Search")}</span>}
          />
          <div className="cq-search-row">
            <input
              type="text"
              className="form-control"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSemanticSearch();
                }
              }}
              placeholder={translate(
                "Search by meaning, area, or issue — e.g. water leakage near school",
              )}
            />
            <button
              type="button"
              className="cq-icon-btn"
              aria-label="Voice search"
              onClick={() => {}}
            >
              <MicIcon />
            </button>
            <SaveButton
              type="button"
              text={
                searchLoading ? translate("Searching...") : translate("Search")
              }
              style={{ width: "110px" }}
              onClick={handleSemanticSearch}
              disabled={searchLoading}
            />
          </div>

          {searchError && (
            <div className="cq-alert-error cq-search-error">{searchError}</div>
          )}

          <hr className="cq-divider" />

          <div className="cq-similarity-row">
            <div className="cq-slider-box">
              <div className="cq-slider-head">
                <span className="cq-slider-label">
                  {translate("Minimum Similarity (Dense)")}
                </span>
                <span className="cq-slider-value">{similarity.toFixed(2)}</span>
              </div>
              <input
                type="range"
                className="cq-slider"
                min="0"
                max="1"
                step="0.05"
                value={similarity}
                onChange={(e) => setSimilarity(Number(e.target.value))}
              />
            </div>

            <div className="cq-legend">
              <span>
                <i className="cq-dot cq-dot-green" />
                {translate("0.8+ Highly similar")}
              </span>
              <span>
                <i className="cq-dot cq-dot-yellow" />
                {translate("0.6+ Related")}
              </span>
              <span>
                <i className="cq-dot cq-dot-red" />
                {translate("<0.6 Weak")}
              </span>
            </div>
          </div>
        </div>

        {/* ---------- Search results ---------- */}
        {searched && !searchError && (
          <div className="cq-results">
            <div className="cq-results-head">
              <h5 className="cq-results-title">
                {translate("Search Results")} ({searchResults.length})
              </h5>
              <button
                type="button"
                className="cq-link-btn"
                onClick={clearSearch}
              >
                {translate("Clear search")}
              </button>
            </div>

            {searchResults.length === 0 ? (
              <p className="cq-empty">{translate("No data Found.")}</p>
            ) : (
              <>
                <div className="cq-results-pager">
                  <div className="cq-pager-left">
                    <button
                      type="button"
                      className="cq-pager-nav"
                      onClick={() => setSearchPage((p) => Math.max(1, p - 1))}
                      disabled={searchPage === 1}
                    >
                      ‹ {translate("Previous")}
                    </button>

                    {Array.from(
                      { length: searchTotalPages },
                      (_, i) => i + 1,
                    ).map((n) => (
                      <button
                        type="button"
                        key={n}
                        className={`cq-pager-num ${
                          n === searchPage ? "cq-pager-active" : ""
                        }`}
                        onClick={() => setSearchPage(n)}
                      >
                        {n}
                      </button>
                    ))}

                    <button
                      type="button"
                      className="cq-pager-nav"
                      onClick={() =>
                        setSearchPage((p) => Math.min(searchTotalPages, p + 1))
                      }
                      disabled={searchPage >= searchTotalPages}
                    >
                      {translate("Next")} ›
                    </button>
                  </div>

                  <span className="cq-pager-info">
                    {translate("Showing")} {searchStart + 1}–
                    {Math.min(
                      searchStart + SEARCH_PAGE_SIZE,
                      searchResults.length,
                    )}{" "}
                    {translate("of")} {searchResults.length}{" "}
                    {translate("results")}
                  </span>
                </div>

                {pagedResults.map((r) => (
                  <div
                    className="cq-result"
                    key={r.complaint_id}
                    onClick={() => openSearchResult(r)}
                  >
                    <div className="cq-result-top">
                      <span className="cq-result-id">{r.complaint_id}</span>
                      <span className={`cq-score ${getScoreClass(r.score)}`}>
                        {translate("Similarity")}: {Number(r.score).toFixed(2)}
                      </span>
                    </div>

                    <div className="cq-result-title">{r.title}</div>

                    <div className="cq-result-tags">
                      <span
                        className={`cq-priority cq-priority-${String(
                          r.priority || "",
                        ).toLowerCase()}`}
                      >
                        {r.priority}
                      </span>
                      <span className="cq-tag">{r.ward}</span>
                      {r.location && (
                        <span className="cq-tag">📍 {r.location}</span>
                      )}
                      <span className="cq-tag">{r.category}</span>
                      <span className="cq-tag">{r.status}</span>
                      <span className="cq-tag">{r.date_relative}</span>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        {/* ---------- Filters ---------- */}
        <div className="cq-card">
          <div className="cq-filters-head">
            <div>
              <h5 className="cq-filters-title">{translate("Filters")}</h5>
              <p className="cq-filters-sub">
                {total} {translate("complaints match the current view")}
              </p>
            </div>
            <SaveButton
              type="button"
              text={translate("Clear all")}
              style={{ width: "110px" }}
              onClick={clearAllFilters}
            />
          </div>

          <div className="row g-3">
            {filterFields.map((field) => (
              <div className="col-12 col-sm-6 col-lg-3" key={field.key}>
                <Label
                  className="label1"
                  text={<span>{translate(field.label)}</span>}
                />
                <select
                  className="cq-select"
                  value={filters[field.key]}
                  onChange={handleFilterChange(field.key)}
                >
                  <option value="">{translate(field.all)}</option>
                  {field.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          {activeFilters.length > 0 && (
            <div className="cq-chips">
              {activeFilters.map((f) => (
                <span className="cq-chip" key={f.key}>
                  {translate(f.label)}: {filters[f.key]}
                  <button
                    type="button"
                    className="cq-chip-x"
                    aria-label={`Remove ${f.label} filter`}
                    onClick={() => removeFilter(f.key)}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* ---------- List ---------- */}
        {error && <div className="cq-alert-error">{error}</div>}

        {submitted && !error && complaints.length === 0 ? (
          <p className="cq-empty">{translate("No data Found.")}</p>
        ) : complaints.length > 0 ? (
          <div className="cq-table-wrap">
            <table className="cq-table">
              <thead>
                <tr>
                  <th>{translate("ID")}</th>
                  <th>{translate("Citizen")}</th>
                  <th>{translate("Department")}</th>
                  <th>{translate("Ward")}</th>
                  <th>{translate("Priority")}</th>
                  <th>{translate("Status")}</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((item) => {
                  const sla = getSla(item);

                  return (
                    <tr
                      key={item.id || item.complaint_id}
                      className="cq-row"
                      tabIndex={0}
                      onClick={() => openComplaint(item)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") openComplaint(item);
                      }}
                    >
                      <td>
                        <span className="cq-id">{item.complaint_id}</span>
                      </td>
                      <td>{item.citizen_name}</td>
                      <td>{item.department}</td>
                      <td>{item.ward || "-"}</td>
                      <td>
                        <span
                          className={`cq-priority cq-priority-${String(
                            item.priority || "",
                          ).toLowerCase()}`}
                        >
                          {item.priority}
                        </span>
                      </td>
                      <td>
                        <div className="cq-status-cell">
                          <span className="cq-status">{item.status}</span>
                          {sla && (
                            <span
                              className={`cq-sla ${
                                sla.overdue ? "cq-sla-overdue" : ""
                              }`}
                            >
                              <ClockIcon /> {sla.text}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}

        {/* ---------- Pagination ---------- */}
        <div className="cq-pagination">
          <SaveButton
            type="button"
            text={translate("Previous")}
            style={{ width: "110px" }}
            onClick={handlePrevious}
            disabled={currentPage === 1}
          />

          <span className="cq-page-info">
            {translate("Page")} {currentPage} / {totalPages || 1}
            {" · "}
            {total} {translate("total")}
          </span>

          <SaveButton
            type="button"
            text={translate("Next")}
            style={{ width: "110px" }}
            onClick={handleNext}
            disabled={currentPage >= totalPages || complaints.length === 0}
          />
        </div>
      </div>
    </div>
  );
};

export default FrmComplaintQueue;