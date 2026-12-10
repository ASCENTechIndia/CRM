import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import Label from "../../../../Components/Label/Label";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import { useLanguage } from "../../../../Context/LanguageProvider";
import "./FrmComplaintDetailsAi.css";

// ---------- STATIC DUMMY DATA (UI only, replace with API later) ----------
const complaint = {
  complaintId: "CMP-2026-00046",
  status: "Open",
  slaBreached: true,
  department: "Public Works Department",
  category: "Road Infrastructure",
  subCategory: "Traffic Congestion",
  ward: null, // null => shows "—" with a "Needs review" badge
  wardNeedsReview: true,
  assignedOfficer: "", // empty => "Not assigned yet"
  description: "Lots of traffic near Dattanagar. I got really irritated.",
  location: "", // empty => "Location not detected — ward may need manual review"
  createdAt: "11/17/2026, 4:43:49 PM",
};

const aiAnalysis = {
  priority: "Low",
  score: 19,
  reasoning:
    "The complaint describes general traffic congestion and personal frustration without indicating an immediate danger, sensitive infrastructure, or emergency.",
};

const voiceRecordings = [
  {
    id: 1,
    name: "voice-note.webm",
    url: "",
    transcript:
      "Language: en Original: Lots of traffic near Dattanagar. I got really irritated. Translated: Lots of traffic near Dattanagar. I got really irritated.",
  },
];

const timeline = [
  {
    id: 1,
    title: "Update",
    actor: "AI System",
    time: "11/17/2026, 4:43:55 PM",
  },
  { id: 2, title: "Update", actor: "System", time: "11/17/2026, 4:43:59 PM" },
];

const similarComplaints = [
  {
    id: "CMP-2026-00051",
    text: "rastyache khup problem aahet savedi area madhe",
  },
];

const statusOptions = ["Open", "In Progress", "Resolved", "Closed", "Rejected"];
const priorityOptions = ["Low", "Medium", "High", "Critical"];
const departmentOptions = [
  "Public Works Department",
  "Water Department",
  "Sanitation Department",
  "Ward Office",
];
const officerOptions = ["Rahul Patil", "Sneha Kulkarni", "Amit Deshmukh"];
// -------------------------------------------------------------------------

// Small inline icons (UI only)
const WarnIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const FrmComplaintDetailsAi = () => {
  const { translate } = useLanguage();
  const navigate = useNavigate();
  const { state } = useLocation();
  const complaintData = state?.complaint
  console.log("complaint Data :", complaintData)

  // Form values (UI only for now)
  const [newStatus, setNewStatus] = useState("");
  const [overridePriority, setOverridePriority] = useState("");
  const [overrideDepartment, setOverrideDepartment] = useState("");
  const [overrideReason, setOverrideReason] = useState("");
  const [selectedOfficer, setSelectedOfficer] = useState("");

  const priorityClass = `cdt-priority cdt-priority-${aiAnalysis.priority.toLowerCase()}`;

  return (
    <div className="main">
      <Header />
      <Navbar />
      <div className="form-container">
        {/* ---------- Title + Back ---------- */}
        <div className="cdt-head">
          <div>
            <h3 className="cdt-title">{complaint.complaintId}</h3>
            <p className="cdt-subtitle">{translate("Complaint Details")}</p>
          </div>
          <SaveButton
            type="button"
            text={translate("Back")}
            style={{ width: "100px" }}
            onClick={() => navigate(-1)}
          />
        </div>

        <div className="row g-3">
          {/* ================= LEFT: Complaint Information ================= */}
          <div className="col-12 col-lg-8">
            <div className="cdt-card cdt-full-height">
              <h5 className="cdt-card-title">
                {translate("Complaint Information")}
              </h5>

              <div className="cdt-field">
                <div className="cdt-label">{translate("Complaint ID")}</div>
                <div className="cdt-value">{complaint.complaintId}</div>
              </div>

              <div className="cdt-field">
                <div className="cdt-label">{translate("Status")}</div>
                <div className="cdt-badges">
                  <span className="cdt-badge">{complaint.status}</span>
                  {complaint.slaBreached && (
                    <span className="cdt-badge cdt-badge-red">
                      <WarnIcon /> {translate("SLA Breached")}
                    </span>
                  )}
                </div>
              </div>

              <div className="cdt-field">
                <div className="cdt-label">{translate("Department")}</div>
                <div className="cdt-value">{complaint.department}</div>
              </div>

              <div className="cdt-field">
                <div className="cdt-label">{translate("Category")}</div>
                <div className="cdt-value">
                  {complaint.category}
                  {complaint.subCategory && (
                    <span className="cdt-sub"> → {complaint.subCategory}</span>
                  )}
                </div>
              </div>

              <div className="cdt-field">
                <div className="cdt-label">{translate("Ward")}</div>
                <div className="cdt-badges">
                  <span className="cdt-value">{complaint.ward || "—"}</span>
                  {complaint.wardNeedsReview && (
                    <span className="cdt-badge cdt-badge-yellow">
                      {translate("Needs review")}
                    </span>
                  )}
                </div>
              </div>

              <div className="cdt-field">
                <div className="cdt-label">{translate("Assigned Officer")}</div>
                <div className="cdt-value">
                  {complaint.assignedOfficer || translate("Not assigned yet")}
                </div>
              </div>

              <div className="cdt-field">
                <div className="cdt-label cdt-label-strong">
                  {translate("Complaint Description")}
                </div>
                <div className="cdt-desc-box">{complaint.description}</div>
              </div>

              <div className="cdt-field">
                <div className="cdt-label">{translate("Location")}</div>
                <div className="cdt-value cdt-value-small">
                  {complaint.location ||
                    translate(
                      "Location not detected — ward may need manual review",
                    )}
                </div>
              </div>

              <div className="cdt-field">
                <div className="cdt-label">{translate("Created")}</div>
                <div className="cdt-value cdt-value-small">
                  {complaint.createdAt}
                </div>
              </div>
            </div>
          </div>

          {/* ================= RIGHT COLUMN ================= */}
          <div className="col-12 col-lg-4">
            {/* AI Analysis */}
            <div className="cdt-card">
              <h5 className="cdt-card-title">{translate("AI Analysis")}</h5>

              <div className="cdt-field">
                <div className="cdt-label">{translate("Priority")}</div>
                <span className={priorityClass}>{aiAnalysis.priority}</span>
              </div>

              <div className="cdt-field">
                <div className="cdt-label">{translate("Score")}</div>
                <div className="cdt-value">{aiAnalysis.score}</div>
              </div>

              <div className="cdt-field mb-0">
                <div className="cdt-label">{translate("Reasoning")}</div>
                <div className="cdt-reasoning">{aiAnalysis.reasoning}</div>
              </div>
            </div>

            {/* Update Status */}
            <div className="cdt-card">
              <h5 className="cdt-card-title">{translate("Update Status")}</h5>
              <select
                className="cdt-select"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
              >
                <option value="">{translate("Select Status")}</option>
                {statusOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <div className="cdt-btn-gap">
                <SaveButton
                  type="button"
                  text={translate("Update Status")}
                  style={{ width: "100%" }}
                  onClick={() => {}}
                />
              </div>
            </div>

            {/* AI Override */}
            <div className="cdt-card">
              <h5 className="cdt-card-title">{translate("AI Override")}</h5>
              <select
                className="cdt-select"
                value={overridePriority}
                onChange={(e) => setOverridePriority(e.target.value)}
              >
                <option value="">{translate("Priority")}</option>
                {priorityOptions.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>

              <select
                className="cdt-select cdt-gap-top"
                value={overrideDepartment}
                onChange={(e) => setOverrideDepartment(e.target.value)}
              >
                <option value="">{translate("Department")}</option>
                {departmentOptions.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <textarea
                className="form-control cdt-gap-top"
                rows="3"
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                placeholder={translate("Reason")}
              />

              <div className="cdt-btn-gap">
                <SaveButton
                  type="button"
                  text={translate("Save Override")}
                  style={{ width: "100%" }}
                  onClick={() => {}}
                />
              </div>
            </div>

            {/* Assign Officer */}
            <div className="cdt-card">
              <h5 className="cdt-card-title">{translate("Assign Officer")}</h5>
              <select
                className="cdt-select"
                value={selectedOfficer}
                onChange={(e) => setSelectedOfficer(e.target.value)}
              >
                <option value="">{translate("Select officer")}</option>
                {officerOptions.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
              <div className="cdt-btn-gap">
                <SaveButton
                  type="button"
                  text={translate("Assign Complaint")}
                  style={{ width: "100%" }}
                  onClick={() => {}}
                  disabled={!selectedOfficer}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ================= Officer Actions ================= */}
        <div className="cdt-card">
          <h5 className="cdt-card-title">{translate("Officer Actions")}</h5>
          <div className="cdt-actions">
            <SaveButton
              type="button"
              text={translate("Mark In Progress")}
              style={{ width: "170px" }}
              onClick={() => {}}
            />
            <SaveButton
              type="button"
              text={translate("Resolve Complaint")}
              style={{ width: "170px" }}
              onClick={() => {}}
            />
            <SaveButton
              type="button"
              text={translate("Override Priority")}
              style={{ width: "170px" }}
              onClick={() => {}}
            />
          </div>
        </div>

        {/* ================= Evidence & Attachments ================= */}
        <div className="cdt-card">
          <h5 className="cdt-card-title">
            {translate("Evidence & Attachments")}
          </h5>

          <p className="cdt-sub-heading">{translate("Voice Recordings")}</p>
          {voiceRecordings.map((v) => (
            <div className="cdt-audio-card" key={v.id}>
              <div className="cdt-audio-head">
                <span>{v.name}</span>
                <a
                  href={v.url || "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="cdt-link"
                >
                  {translate("Open in new tab")}
                </a>
              </div>
              <audio controls src={v.url} className="cdt-audio" />

              <div className="cdt-transcript">
                <div className="cdt-transcript-label">
                  {translate("Transcript")}
                </div>
                <div className="cdt-transcript-text">{v.transcript}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ================= Tracking Timeline ================= */}
        <div className="cdt-card">
          <h5 className="cdt-card-title">{translate("Tracking Timeline")}</h5>
          <div className="cdt-timeline">
            {timeline.map((t) => (
              <div className="cdt-timeline-item" key={t.id}>
                <span className="cdt-timeline-dot" />
                <div className="cdt-timeline-box">
                  <div className="cdt-timeline-title">{t.title}</div>
                  <div className="cdt-timeline-meta">
                    <span>{t.actor}</span>
                    <span>{t.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ================= Similar Complaints ================= */}
        <div className="cdt-card">
          <h5 className="cdt-card-title">{translate("Similar Complaints")}</h5>
          {similarComplaints.map((s) => (
            <div className="cdt-similar-item" key={s.id}>
              <div className="cdt-similar-id">{s.id}</div>
              <div className="cdt-similar-text">{s.text}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FrmComplaintDetailsAi;
