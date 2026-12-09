
import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import Navbar from "../../../HOC/Navbar/Navbar";
import Header from "../../../HOC/Header/Header";
import { useLanguage } from "../../../Context/LanguageProvider";
import { useLoader } from "../../../Context/LoaderContext";

import {
  getCitizenAIComplaintStatus,
  getCitizenAIComplaintAttachments,
} from "../../../../aiComplaintApi";

import "./CitizenDashboardStatusAi.css";

// Status stepper
const statusSteps = [
  { key: "register", label: "Complaint Registered" },
  { key: "assigned", label: "Department Assigned" },
  { key: "in progress", label: "Work In Progress" },
  { key: "resolved", label: "Resolved & Closed" },
];

// Small inline icons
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

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Not available";

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getCurrentStatusIndex = (status) => {
  const normalizedStatus = String(status || "")
    .trim()
    .toLowerCase();

  if (["resolved", "closed", "completed"].includes(normalizedStatus)) {
    return 3;
  }

  if (
    normalizedStatus === "in progress" ||
    normalizedStatus === "in_progress" ||
    normalizedStatus === "processing"
  ) {
    return 2;
  }

  if (
    normalizedStatus === "assigned" ||
    normalizedStatus === "department assigned"
  ) {
    return 1;
  }

  // Open, pending, and unknown statuses start at registration.
  return 0;
};

const CitizenDashboardStatusAi = () => {
  const { translate } = useLanguage();
  const { setLoading } = useLoader();
  const navigate = useNavigate();
  const location = useLocation();

  const complaintId = location.state?.complaintId || "";

  const [complaintData, setComplaintData] = useState(null);
  const [attachments, setAttachments] = useState([]);
  const [error, setError] = useState("");

  // Fetch complaint details and attachments
  const fetchComplaintDetails = async () => {
    if (!complaintId) {
      setError("Complaint ID not found. Please select a complaint again.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const [statusResult, attachmentResult] = await Promise.allSettled([
        getCitizenAIComplaintStatus(complaintId),
        getCitizenAIComplaintAttachments(complaintId),
      ]);

      if (statusResult.status === "rejected") {
        throw statusResult.reason;
      }

      const statusData = statusResult.value?.data;
      setComplaintData(statusData);

      if (attachmentResult.status === "fulfilled") {
        const attachmentData = attachmentResult.value?.data;
        setAttachments(attachmentData?.attachments || []);
      } else {
        console.error(
          "Unable to fetch complaint attachments:",
          attachmentResult.reason
        );
        setAttachments([]);
      }
    } catch (error) {
      console.error("Unable to fetch complaint details:", error);

      setError(
        error?.response?.data?.detail ||
          error?.response?.data?.message ||
          "Unable to fetch complaint details. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaintDetails();
    // Fetch again when the complaint ID changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [complaintId]);

  const currentIndex = useMemo(
    () => getCurrentStatusIndex(complaintData?.status),
    [complaintData?.status]
  );

  const photos = attachments.filter(
    (item) => item.file_type?.toLowerCase() === "image"
  );

  const voiceRecordings = attachments.filter(
    (item) => item.file_type?.toLowerCase() === "audio"
  );

  const detailRows = complaintData
    ? [
        {
          icon: icons.category,
          label: "Category",
          value: [
            complaintData.parent_category,
            complaintData.sub_category,
          ]
            .filter(Boolean)
            .join(" (") +
            (complaintData.sub_category ? ")" : ""),
        },
        {
          icon: icons.department,
          label: "Department",
          value: complaintData.department || "Not assigned",
        },
        {
          icon: icons.officer,
          label: "Assigned Officer",
          value:
            complaintData.assigned_officer_name || "Pending Assignment",
        },
        {
          icon: icons.location,
          label: "Location",
          value: complaintData.address || "Not available",
        },
        {
          icon: icons.calendar,
          label: "Submitted On",
          value: formatDate(complaintData.created_at),
        },
        {
          icon: icons.clock,
          label: "Estimated Resolution",
          value: complaintData.estimated_resolution_hours
            ? `${complaintData.estimated_resolution_hours} hours`
            : "Not available",
        },
      ]
    : [];

  return (
    <div className="main">
      <Header />
      <Navbar />

      <div className="form-container">
        {/* Page title */}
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
            <h4 className="cs-title">
              {complaintData?.complaint_id || complaintId || "Complaint"}
            </h4>
            <p className="cs-subtitle">
              {translate("Complaint Details")}
            </p>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
            <button
              type="button"
              className="btn btn-sm btn-outline-danger ms-3"
              onClick={fetchComplaintDetails}
            >
              Retry
            </button>
          </div>
        )}

        {!complaintData && !error && (
          <div className="cs-card cs-section text-center">
            Loading complaint details...
          </div>
        )}

        {complaintData && (
          <>
            {/* Status stepper */}
            <div className="cs-card cs-stepper">
              {statusSteps.map((step, index) => {
                const isDone = index <= currentIndex;
                const isCurrent = index === currentIndex;

                const lineLeftDone = index <= currentIndex;
                const lineRightDone = index < currentIndex;

                return (
                  <div className="cs-step" key={step.key}>
                    <div className="cs-step-track">
                      <span
                        className={`cs-line ${
                          lineLeftDone ? "cs-line-done" : ""
                        } ${index === 0 ? "cs-line-first" : ""}`}
                      />

                      <span
                        className={`cs-circle ${
                          isDone ? "cs-circle-done" : ""
                        } ${
                          isCurrent ? "cs-circle-current" : ""
                        }`}
                      >
                        {isDone ? icons.check : index + 1}
                      </span>

                      <span
                        className={`cs-line ${
                          lineRightDone ? "cs-line-done" : ""
                        } ${
                          index === statusSteps.length - 1
                            ? "cs-line-last"
                            : ""
                        }`}
                      />
                    </div>

                    <div
                      className={`cs-step-label ${
                        isDone ? "cs-step-label-done" : ""
                      }`}
                    >
                      {translate(step.label)}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Status and priority */}
            <div className="cs-card cs-section">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                  <h5 className="cs-section-title mb-1">
                    {translate("Complaint Status")}
                  </h5>
                  <span className="text-muted">
                    {translate("Current Status")}:{" "}
                    <strong>{complaintData.status || "Not available"}</strong>
                  </span>
                </div>

                <div className="d-flex flex-wrap gap-2">
                  {complaintData.priority && (
                    <span className="badge bg-warning text-dark">
                      {translate("Priority")}: {complaintData.priority}
                    </span>
                  )}

                  {complaintData.processing_status && (
                    <span className="badge bg-info text-dark">
                      {translate("Processing")}:{" "}
                      {complaintData.processing_status}
                    </span>
                  )}
                </div>
              </div>

              {complaintData.rejection_reason && (
                <div className="alert alert-danger mt-3 mb-0">
                  <strong>{translate("Rejection Reason")}:</strong>{" "}
                  {complaintData.rejection_reason}
                </div>
              )}
            </div>

            {/* Description and details */}
            <div className="row g-3">
              <div className="col-12 col-lg-8">
                {/* Description */}
                <div className="cs-card cs-section">
                  <h5 className="cs-section-title">
                    {translate("Description")}
                  </h5>

                  <div className="cs-desc-box">
                    {complaintData.description ||
                      complaintData.description_original ||
                      "No description available"}
                  </div>

                  {complaintData.ai_reason && (
                    <div className="mt-3">
                      <h6>{translate("AI Assessment")}</h6>
                      <p className="mb-0">{complaintData.ai_reason}</p>
                    </div>
                  )}
                </div>

                {/* Evidence and attachments */}
                <div className="cs-card cs-section">
                  <h5 className="cs-section-title">
                    {translate("Evidence & Attachments")}
                  </h5>

                  {/* Photos */}
                  <p className="cs-sub-heading">
                    {translate("Photos")}
                  </p>

                  {photos.length > 0 ? (
                    <div className="cs-photo-list">
                      {photos.map((photo) => (
                        <a
                          key={photo.id}
                          href={photo.storage_url}
                          target="_blank"
                          rel="noreferrer"
                          title={photo.original_filename}
                        >
                          <img
                            src={photo.storage_url}
                            alt={photo.original_filename || "Complaint evidence"}
                            className="cs-photo"
                          />
                        </a>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted">
                      {translate("No photos attached")}
                    </p>
                  )}

                  {/* Voice recordings */}
                  <p className="cs-sub-heading mt-4">
                    {translate("Voice Recordings")}
                  </p>

                  {voiceRecordings.length > 0 ? (
                    voiceRecordings.map((voice) => (
                      <div className="cs-audio-card" key={voice.id}>
                        <div className="cs-audio-head">
                          <span>
                            {voice.original_filename || "Voice recording"}
                          </span>

                          <a
                            href={voice.storage_url}
                            target="_blank"
                            rel="noreferrer"
                            className="cs-link"
                          >
                            {translate("Open in new tab")}
                          </a>
                        </div>

                        <audio
                          controls
                          src={voice.storage_url}
                          className="cs-audio"
                        >
                          Your browser does not support audio playback.
                        </audio>

                        {voice.transcript && (
                          <p className="mt-2 mb-0">
                            <strong>{translate("Transcript")}:</strong>{" "}
                            {voice.transcript}
                          </p>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-muted">
                      {translate("No voice recordings attached")}
                    </p>
                  )}
                </div>
              </div>

              {/* Complaint details */}
              <div className="col-12 col-lg-4">
                <div className="cs-card cs-section">
                  <h5 className="cs-section-title">
                    {translate("Complaint")}
                  </h5>

                  <div className="cs-detail-list">
                    {detailRows.map((row) => (
                      <div className="cs-detail-item" key={row.label}>
                        <span className="cs-detail-icon">
                          {row.icon}
                        </span>

                        <div>
                          <div className="cs-detail-label">
                            {translate(row.label)}
                          </div>

                          <div className="cs-detail-value">
                            {row.value || "Not available"}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CitizenDashboardStatusAi;
