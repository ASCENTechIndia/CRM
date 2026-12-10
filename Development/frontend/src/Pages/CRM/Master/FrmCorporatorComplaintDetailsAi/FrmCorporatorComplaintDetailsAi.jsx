import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import { useLanguage } from "../../../../Context/LanguageProvider";
import { useLoader } from "../../../../Context/LoaderContext";
import {
  getCorporatorStatusDetails,
  getCorporatorTracking,
  getCorporatorDuplicate,
  getCorporatorAttachments,
} from "../../../../../aiComplaintApi";
import "./FrmCorporatorComplaintDetailsAi.css";

const DAY_MS = 24 * 60 * 60 * 1000;

const CLOSED_STATUSES = ["Resolved", "Closed", "Rejected"];

const getResponseData = (response) =>
  response?.data?.data || response?.data || {};

// "12/4/2026, 6:26:14 PM"
const formatDateTime = (value) =>
  value ? new Date(value).toLocaleString("en-US") : "-";

// "Dec 4, 10:26 PM"
const formatShortDateTime = (date) =>
  date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

const pluralDays = (n) => `${n} ${n === 1 ? "day" : "days"}`;

// Small inline icons
const PinIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#d9363e"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const FrmCorporatorComplaintDetailsAi = () => {
  const { translate } = useLanguage();
  const { setLoading } = useLoader();
  const navigate = useNavigate();
  const { state } = useLocation();

  const complaintId = state?.complaint?.complaint_id || state?.complaintId;

  const [status, setStatus] = useState(null);
  const [events, setEvents] = useState([]);
  const [duplicateCount, setDuplicateCount] = useState(0);
  const [attachments, setAttachments] = useState([]);
  const [error, setError] = useState("");

  // Call the four APIs together with the complaint id
  useEffect(() => {
    if (!complaintId) return;

    const fetchAll = async () => {
      try {
        setLoading(true);
        setError("");

        const [statusRes, trackingRes, duplicateRes, attachmentRes] =
          await Promise.allSettled([
            getCorporatorStatusDetails(complaintId),
            getCorporatorTracking(complaintId),
            getCorporatorDuplicate(complaintId),
            getCorporatorAttachments(complaintId),
          ]);

        // The status API is required for the page; the others are optional
        if (statusRes.status === "rejected") {
          throw statusRes.reason;
        }
        setStatus(getResponseData(statusRes.value));

        if (trackingRes.status === "fulfilled") {
          const data = getResponseData(trackingRes.value);
          setEvents(Array.isArray(data.events) ? data.events : []);
        }

        if (duplicateRes.status === "fulfilled") {
          const data = getResponseData(duplicateRes.value);
          setDuplicateCount(
            data.total_duplicates_found ?? data.duplicates?.length ?? 0,
          );
        }

        if (attachmentRes.status === "fulfilled") {
          const data = getResponseData(attachmentRes.value);
          setAttachments(Array.isArray(data.attachments) ? data.attachments : []);
        }
      } catch (err) {
        console.error("Failed to load complaint details:", err);
        setError(
          err?.response?.data?.message ||
            "Unable to load complaint details. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [complaintId]);

  // ---------- Values prepared for the page ----------
  const photos = attachments.filter((a) => a.file_type === "image");
  const voices = attachments.filter(
    (a) => a.file_type === "audio" || a.file_type === "voice",
  );

  let summaryText = "";
  let deadlineText = "-";
  let deadlineOverdue = false;
  let dueText = "-";
  let timeOpenText = "-";

  if (status?.created_at) {
    const created = new Date(status.created_at).getTime();
    const now = Date.now();
    const daysOpen = Math.max(0, Math.floor((now - created) / DAY_MS));
    timeOpenText = pluralDays(daysOpen);

    const issue = (status.sub_category || status.parent_category || "").toLowerCase();
    const filedText = `This complaint about ${issue} was filed ${pluralDays(daysOpen)} ago. It is with the ${status.department}`;

    if (status.estimated_resolution_hours != null) {
      const dueTime =
        created + Number(status.estimated_resolution_hours) * 60 * 60 * 1000;
      dueText = formatShortDateTime(new Date(dueTime));

      if (CLOSED_STATUSES.includes(status.status)) {
        deadlineText = status.status;
        summaryText = `${filedText}. Its current status is ${status.status}.`;
      } else if (now > dueTime) {
        const overdueDays = Math.max(0, Math.floor((now - dueTime) / DAY_MS));
        deadlineOverdue = true;
        deadlineText = `Overdue by ${pluralDays(overdueDays)}`;
        summaryText = `${filedText} and is overdue by ${pluralDays(overdueDays)}.`;
      } else {
        deadlineText = "On track";
        summaryText = `${filedText} and is due by ${dueText}.`;
      }
    } else {
      summaryText = `${filedText}.`;
    }
  }

  // No complaint id (page opened directly, or refreshed)
  if (!complaintId) {
    return (
      <div className="main">
        <Header />
        <Navbar />
        <div className="form-container">
          <p className="cdd-empty">{translate("Complaint not found.")}</p>
          <div className="cdd-center">
            <SaveButton
              type="button"
              text={translate("Back")}
              style={{ width: "100px" }}
              onClick={() => navigate(-1)}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="main">
      <Header />
      <Navbar />
      <div className="form-container">
        {/* ---------- Title + Back ---------- */}
        <div className="cdd-head">
          <div>
            <h3 className="cdd-title">{complaintId}</h3>
            <p className="cdd-subtitle">{translate("Complaint Details")}</p>
          </div>
          <SaveButton
            type="button"
            text={translate("Back")}
            style={{ width: "100px" }}
            onClick={() => navigate(-1)}
          />
        </div>

        {error && <div className="cdd-alert-error">{error}</div>}

        {status && (
          <>
            <div className="row g-3">
              {/* ================= LEFT: Complaint Information ================= */}
              <div className="col-12 col-lg-8">
                <div className="cdd-card cdd-full-height">
                  <h5 className="cdd-card-title">
                    {translate("Complaint Information")}
                  </h5>

                  <div className="cdd-field">
                    <div className="cdd-label">{translate("Complaint ID")}</div>
                    <div className="cdd-value">{status.complaint_id}</div>
                  </div>

                  <div className="cdd-field">
                    <div className="cdd-label">{translate("Status")}</div>
                    <span className="cdd-badge">{status.status}</span>
                  </div>

                  <div className="cdd-field">
                    <div className="cdd-label">{translate("Department")}</div>
                    <div className="cdd-value">{status.department}</div>
                  </div>

                  <div className="cdd-field">
                    <div className="cdd-label">{translate("Category")}</div>
                    <div className="cdd-value">
                      {status.parent_category}
                      {status.sub_category && (
                        <span className="cdd-sub"> → {status.sub_category}</span>
                      )}
                    </div>
                  </div>

                  <div className="cdd-field">
                    <div className="cdd-label">{translate("Ward")}</div>
                    <div className="cdd-value">{status.ward || "-"}</div>
                  </div>

                  <div className="cdd-field">
                    <div className="cdd-label">
                      {translate("Assigned Officer")}
                    </div>
                    <div className="cdd-value">
                      {status.assigned_officer_name ||
                        translate("Not assigned yet")}
                    </div>
                  </div>

                  <div className="cdd-field">
                    <div className="cdd-label cdd-label-strong">
                      {translate("Complaint Description")}
                    </div>
                    <div className="cdd-desc-box">{status.description}</div>
                  </div>

                  <div className="cdd-field">
                    <div className="cdd-label">{translate("Location")}</div>
                    <div className="cdd-value cdd-value-small">
                      <PinIcon /> {status.address || "-"}
                    </div>
                    <div className="cdd-location-note">
                      {status.latitude == null
                        ? `${translate("Inferred from description")} · ${status.ward}`
                        : status.ward}
                    </div>
                  </div>

                  <div className="cdd-field mb-0">
                    <div className="cdd-label">{translate("Created")}</div>
                    <div className="cdd-value cdd-value-small">
                      {formatDateTime(status.created_at)}
                    </div>
                  </div>
                </div>
              </div>

              {/* ================= RIGHT: Summary ================= */}
              <div className="col-12 col-lg-4">
                <div className="cdd-card">
                  <h6 className="cdd-card-title cdd-summary-title">
                    {translate("Summary")}
                  </h6>

                  {summaryText && (
                    <div className="cdd-summary-box">{summaryText}</div>
                  )}

                  <div className="cdd-row">
                    <span className="cdd-row-label">{translate("Problem")}</span>
                    <span className="cdd-row-value">
                      {status.sub_category || status.parent_category}
                    </span>
                  </div>
                  <div className="cdd-row">
                    <span className="cdd-row-label">
                      {translate("Department")}
                    </span>
                    <span className="cdd-row-value">{status.department}</span>
                  </div>

                  <div
                    className={`cdd-priority-box cdd-priority-${String(
                      status.priority || "",
                    ).toLowerCase()}`}
                  >
                    <div className="cdd-priority-label">
                      {translate("Priority")}
                    </div>
                    <div className="cdd-priority-value">{status.priority}</div>
                    {status.estimated_resolution_hours != null && (
                      <div className="cdd-priority-note">
                        {translate("Target resolution time")}:{" "}
                        {status.estimated_resolution_hours} {translate("hours")}
                      </div>
                    )}
                  </div>

                  <div className="cdd-row">
                    <span className="cdd-row-label">
                      {translate("Deadline status")}
                    </span>
                    <span
                      className={`cdd-row-value ${
                        deadlineOverdue ? "cdd-red" : ""
                      }`}
                    >
                      {deadlineText}
                    </span>
                  </div>
                  <div className="cdd-row">
                    <span className="cdd-row-label">
                      {translate("Resolution due")}
                    </span>
                    <span className="cdd-row-value">{dueText}</span>
                  </div>
                  <div className="cdd-row">
                    <span className="cdd-row-label">{translate("Time open")}</span>
                    <span className="cdd-row-value">{timeOpenText}</span>
                  </div>
                  <div className="cdd-row">
                    <span className="cdd-row-label">
                      {translate("Duplicate reports")}
                    </span>
                    <span className="cdd-row-value">
                      {duplicateCount > 0 ? duplicateCount : translate("None")}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* ================= Evidence & Attachments ================= */}
            <div className="cdd-card">
              <h5 className="cdd-card-title">
                {translate("Evidence & Attachments")}
              </h5>

              {attachments.length === 0 && (
                <p className="cdd-muted">{translate("No attachments")}</p>
              )}

              {photos.length > 0 && (
                <>
                  <p className="cdd-sub-heading">{translate("Photos")}</p>
                  <div className="cdd-photo-list">
                    {photos.map((photo) => (
                      <a
                        key={photo.id}
                        href={photo.storage_url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <img
                          src={photo.storage_url}
                          alt={photo.original_filename || "Complaint evidence"}
                          className="cdd-photo"
                        />
                      </a>
                    ))}
                  </div>
                </>
              )}

              {voices.length > 0 && (
                <>
                  <p className="cdd-sub-heading">
                    {translate("Voice Recordings")}
                  </p>
                  {voices.map((voice) => (
                    <div className="cdd-audio-card" key={voice.id}>
                      <div className="cdd-audio-head">
                        <span>{voice.original_filename}</span>
                        <a
                          href={voice.storage_url}
                          target="_blank"
                          rel="noreferrer"
                          className="cdd-link"
                        >
                          {translate("Open in new tab")}
                        </a>
                      </div>
                      <audio
                        controls
                        src={voice.storage_url}
                        className="cdd-audio"
                      />
                      {voice.transcript && (
                        <div className="cdd-transcript">
                          <div className="cdd-transcript-label">
                            {translate("Transcript")}
                          </div>
                          <div>{voice.transcript}</div>
                        </div>
                      )}
                    </div>
                  ))}
                </>
              )}
            </div>

            {/* ================= Tracking Timeline ================= */}
            <div className="cdd-card">
              <h5 className="cdd-card-title">
                {translate("Tracking Timeline")}
              </h5>

              {events.length === 0 ? (
                <p className="cdd-muted">{translate("No updates yet")}</p>
              ) : (
                <div className="cdd-timeline">
                  {events.map((event, index) => (
                    <div className="cdd-timeline-item" key={`${event.timestamp}-${index}`}>
                      <span className="cdd-timeline-dot" />
                      <div className="cdd-timeline-box">
                        <div className="cdd-timeline-title">{event.title}</div>
                        {event.description && (
                          <div className="cdd-timeline-desc">
                            {event.description}
                          </div>
                        )}
                        <div className="cdd-timeline-meta">
                          <span>{event.actor}</span>
                          <span>{formatDateTime(event.timestamp)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default FrmCorporatorComplaintDetailsAi;