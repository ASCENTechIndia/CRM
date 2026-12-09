import React from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../../HOC/Navbar/Navbar";
import Header from "../../../HOC/Header/Header";
import { useLanguage } from "../../../Context/LanguageProvider";
import "./CitizenDashboardStatusAi.css";

// ---------- STATIC DUMMY DATA (UI only, replace with API later) ----------
// Change this key to test the stepper: "register" | "assigned" | "in progress" | "resolved"
const currentStatusKey = "assigned";

// Order matters: stepper marks every step up to (and including) the matched key
const statusSteps = [
  { key: "register", label: "Complaint Registered" },
  { key: "assigned", label: "Department Assigned" },
  { key: "in progress", label: "Work In Progress" },
  { key: "resolved", label: "Resolved & Closed" },
];

const complaintData = {
  complaintNo: "CMP-2026-00058",
  description: "water leakge in savedi",
  category: "Water Supply (Water Leakage)",
  department: "Water Department",
  assignedOfficer: "Pending Assignment",
  location: "Savedi, Ahilyanagar, Maharashtra 414003, India",
  submittedOn: "12/8/2026, 3:10:47 PM",
  estimatedResolution: "12 hours",
};

const photos = [{ id: 1, url: "https://placehold.co/160x160?text=Photo" }];

const voiceRecordings = [{ id: 1, name: "voice-note.webm", url: "" }];
// -------------------------------------------------------------------------

// Small inline icons (feather-style) so no extra package is needed
const Icon = ({ children, size = 18 }) => (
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

const icons = {
  back: (
    <Icon size={20}>
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </Icon>
  ),
  check: (
    <Icon size={16}>
      <polyline points="20 6 9 17 4 12" />
    </Icon>
  ),
  category: (
    <Icon>
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
      <line x1="7" y1="7" x2="7.01" y2="7" />
    </Icon>
  ),
  department: (
    <Icon>
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </Icon>
  ),
  officer: (
    <Icon>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </Icon>
  ),
  location: (
    <Icon>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </Icon>
  ),
  calendar: (
    <Icon>
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </Icon>
  ),
  clock: (
    <Icon>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </Icon>
  ),
};

const CitizenDashboardStatusAi = () => {
  const { translate } = useLanguage();
  const navigate = useNavigate();

  // Match the key coming from API with our steps (case-insensitive)
  const currentIndex = statusSteps.findIndex(
    (s) => s.key === String(currentStatusKey).trim().toLowerCase(),
  );

  const detailRows = [
    { icon: icons.category, label: "Category", value: complaintData.category },
    {
      icon: icons.department,
      label: "Department",
      value: complaintData.department,
    },
    {
      icon: icons.officer,
      label: "Assigned Officer",
      value: complaintData.assignedOfficer,
    },
    { icon: icons.location, label: "Location", value: complaintData.location },
    {
      icon: icons.calendar,
      label: "Submitted On",
      value: complaintData.submittedOn,
    },
    {
      icon: icons.clock,
      label: "Estimated Resolution",
      value: complaintData.estimatedResolution,
    },
  ];

  return (
    <div className="main">
      <Header />
      <Navbar />
      <div className="form-container">
        {/* ---------- Page title with back arrow ---------- */}
        <div className="cs-title-row">
          <button
            type="button"
            className="cs-back-btn"
            onClick={() => navigate(-1)}
            aria-label="Back"
          >
            {icons.back}
          </button>
          <div>
            <h4 className="cs-title">{complaintData.complaintNo}</h4>
            <p className="cs-subtitle">{translate("Complaint Details")}</p>
          </div>
        </div>

        {/* ---------- Status stepper ---------- */}
        <div className="cs-card cs-stepper">
          {statusSteps.map((step, index) => {
            const isDone = index <= currentIndex; // marked with check
            const isCurrent = index === currentIndex; // highlighted ring
            const lineLeftDone = index <= currentIndex;
            const lineRightDone = index < currentIndex;

            return (
              <div className="cs-step" key={step.key}>
                <div className="cs-step-track">
                  <span
                    className={`cs-line ${lineLeftDone ? "cs-line-done" : ""} ${
                      index === 0 ? "cs-line-first" : ""
                    }`}
                  />
                  <span
                    className={`cs-circle ${isDone ? "cs-circle-done" : ""} ${
                      isCurrent ? "cs-circle-current" : ""
                    }`}
                  >
                    {isDone ? icons.check : index + 1}
                  </span>
                  <span
                    className={`cs-line ${lineRightDone ? "cs-line-done" : ""} ${
                      index === statusSteps.length - 1 ? "cs-line-last" : ""
                    }`}
                  />
                </div>
                <div
                  className={`cs-step-label ${isDone ? "cs-step-label-done" : ""}`}
                >
                  {translate(step.label)}
                </div>
              </div>
            );
          })}
        </div>

        {/* ---------- Description / Evidence (left) + Complaint details (right) ---------- */}
        <div className="row g-3">
          <div className="col-12 col-lg-8">
            {/* Description */}
            <div className="cs-card cs-section">
              <h5 className="cs-section-title">{translate("Description")}</h5>
              <div className="cs-desc-box">{complaintData.description}</div>
            </div>

            {/* Evidence & Attachments */}
            <div className="cs-card cs-section">
              <h5 className="cs-section-title">
                {translate("Evidence & Attachments")}
              </h5>

              <p className="cs-sub-heading">{translate("Photos")}</p>
              <div className="cs-photo-list">
                {photos.map((p) => (
                  <img
                    key={p.id}
                    src={p.url}
                    alt="Complaint evidence"
                    className="cs-photo"
                  />
                ))}
              </div>

              <p className="cs-sub-heading">{translate("Voice Recordings")}</p>
              {voiceRecordings.map((v) => (
                <div className="cs-audio-card" key={v.id}>
                  <div className="cs-audio-head">
                    <span>{v.name}</span>
                    <a
                      href={v.url || "#"}
                      target="_blank"
                      rel="noreferrer"
                      className="cs-link"
                    >
                      {translate("Open in new tab")}
                    </a>
                  </div>
                  <audio controls src={v.url} className="cs-audio" />
                </div>
              ))}
            </div>
          </div>

          {/* Complaint details */}
          <div className="col-12 col-lg-4">
            <div className="cs-card cs-section">
              <h5 className="cs-section-title">{translate("Complaint")}</h5>
              <div className="cs-detail-list">
                {detailRows.map((row) => (
                  <div className="cs-detail-item" key={row.label}>
                    <span className="cs-detail-icon">{row.icon}</span>
                    <div>
                      <div className="cs-detail-label">
                        {translate(row.label)}
                      </div>
                      <div className="cs-detail-value">{row.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CitizenDashboardStatusAi;
