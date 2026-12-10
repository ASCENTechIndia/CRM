import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import Label from "../../../../Components/Label/Label";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import { useLanguage } from "../../../../Context/LanguageProvider";
import "./FrmComplaintDetailsAi.css";
import React, { useEffect, useState } from "react";
import {
  getComplaintDetails,
  getComplaintTracking,
  getOfficersList,
  getComplaintDuplicates,
  getComplaintAttachments,
  getDashboardStats,
   searchComplaints,
    assignComplaintOfficer,
  overrideComplaintAI,
  updateComplaintStatus,
  getComplaintsFilters,
  
} from "../../../../../aiComplaintApi";
import { useAIAuth } from "../../../../Context/AIAuthContext";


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

  // Selected complaint from Complaint Queue
  const selectedComplaint = state?.complaint;

  const complaintId =
    selectedComplaint?.complaint_id ||
    selectedComplaint?.complaintId;

  // API states
  const [complaint, setComplaint] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [similarComplaints, setSimilarComplaints] = useState([]);
  const [attachments, setAttachments] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Form states
  const [newStatus, setNewStatus] = useState("");
  const [overridePriority, setOverridePriority] = useState("");
  const [overrideDepartment, setOverrideDepartment] = useState("");
  const [overrideReason, setOverrideReason] = useState("");
  const [selectedOfficer, setSelectedOfficer] = useState("");


  const [priorityOptions, setPriorityOptions] = useState([]);
const [departmentOptions, setDepartmentOptions] = useState([]);
const [linkedDuplicates, setLinkedDuplicates] = useState([]);
const [statusOptions, setStatusOptions] = useState([]);

const [popup, setPopup] = useState({
  show: false,
  type: "",
  text: "",
});

const showActionMessage = (type, text) => {
  setPopup({
    show: true,
    type,
    text,
  });

  setTimeout(() => {
    setPopup({
      show: false,
      type: "",
      text: "",
    });
  }, 3000);
};

const {officer} = useAIAuth();  
const ADMIN_NAME = officer?.officer_name;

const [actionLoading, setActionLoading] = useState({
  assign: false,
  override: false,
  status: false,
});

const [actionMessage, setActionMessage] = useState({
  type: "",
  text: "",
});

  // Fetch all complaint details
  useEffect(() => {
    if (!complaintId) {
      setError("Complaint ID not found.");
      return;
    }

    let isMounted = true;

    const fetchComplaintData = async () => {
      try {
        setLoading(true);
        setError("");

        const results = await Promise.allSettled([
          getComplaintDetails(complaintId),
          getComplaintTracking(complaintId),
          getOfficersList(),
          getComplaintDuplicates(complaintId),
          getComplaintAttachments(complaintId),
          getDashboardStats(),
          getComplaintsFilters(),
        ]);

        if (!isMounted) return;

       const getData = (result) =>
  result.status === "fulfilled"
    ? result.value?.data?.data ||
      result.value?.data ||
      {}
    : {};

        // 1. Complaint Details
       // 1. Complaint Details
if (results[0].status === "fulfilled") {
  const data = getData(results[0]);

  setComplaint(data);

  setNewStatus(data.status || "");
  setOverridePriority(data.priority || "");
setOverrideDepartment(data.department_code || "");
  setSelectedOfficer(data.assigned_officer_id || "");

  // Search similar complaints using complaint category
  try {
    const searchResponse = await searchComplaints({
      query: data.parent_category || data.description || "",
      limit: 5,
    });

    const searchData =
      searchResponse?.data?.data ||
      searchResponse?.data ||
      {};

    setSimilarComplaints(searchData.results || []);
  } catch (searchError) {
    console.error("Similar complaints search failed:", searchError);
    setSimilarComplaints([]);
  }
} else {
  throw results[0].reason;
}

        // 2. Tracking Timeline
        if (results[1].status === "fulfilled") {
          const data = getData(results[1]);

          setTimeline(
            (data.events || []).map((event, index) => ({
              id: index + 1,
              title: event.title || "Update",
              actor: event.actor || "System",
              description: event.description,
              time: event.timestamp,
            })) 
          );
        }

        // 3. Officers
if (results[2].status === "fulfilled") {
  const data = getData(results[2]);

  const activeOfficers = (Array.isArray(data) ? data : [])
    .filter(
      (officer) =>
        officer.is_active &&
        String(officer.role).toLowerCase() === "officer"
    );

  setOfficers(activeOfficers);
}

// 4. Duplicate Complaints
if (results[3].status === "fulfilled") {
  const data = getData(results[3]);

  setLinkedDuplicates(data.duplicates || []);
}

// 5. Attachments
if (results[4].status === "fulfilled") {
  const data = getData(results[4]);
  setAttachments(data.attachments || []);
}

// 7. Dynamic Dropdown Options - Filters API
if (results[6].status === "fulfilled") {
  const data = getData(results[6]);

  // Priority Dropdown
  setPriorityOptions(
    Array.isArray(data.priorities)
      ? data.priorities
      : []
  );

  // Department Dropdown
  setDepartmentOptions(
    Array.isArray(data.departments)
      ? data.departments
      : []
  );

  // Status Dropdown
  setStatusOptions(
    Array.isArray(data.statuses)
      ? data.statuses
      : []
  );
} else {
  console.error(
    "Failed to fetch complaint filters:",
    results[6].reason
  );
}
      } catch (err) {
        console.error("Failed to load complaint details:", err);

        if (isMounted) {
          setError(
            err?.response?.data?.message ||
            "Unable to load complaint details."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchComplaintData();

    return () => {
      isMounted = false;
    };
  }, [complaintId]);

  if (loading && !complaint) {
    return (
      <div className="main">
        <Header />
        <Navbar />
        <div className="form-container">
          Loading complaint details...
        </div>
      </div>
    );
  }

  if (error && !complaint) {
    return (
      <div className="main">
        <Header />
        <Navbar />
        <div className="form-container">
          <div className="alert alert-danger">{error}</div>
          <SaveButton
            type="button"
            text={translate("Back")}
            onClick={() => navigate(-1)}
          />
        </div>
      </div>
    );
  }

  if (!complaint) return null;

  // SLA calculation
  const dueTime =
    complaint.created_at && complaint.estimated_resolution_hours != null
      ? new Date(complaint.created_at).getTime() +
        Number(complaint.estimated_resolution_hours) * 3600000
      : null;

  const slaBreached =
    dueTime !== null &&
    !["Resolved", "Closed", "Rejected"].includes(complaint.status) &&
    Date.now() > dueTime;

  const aiAnalysis = {
    priority: complaint.priority || "Low",
    score: complaint.priority_score ?? 0,
    reasoning: complaint.ai_reason || "No AI reasoning available.",
  };

  const priorityClass =
    `cdt-priority cdt-priority-${String(
      aiAnalysis.priority
    ).toLowerCase()}`;

  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? "-"
      : parsedDate.toLocaleString("en-IN");
  };


const refreshComplaintData = async () => {
  try {
    const results = await Promise.allSettled([
      getComplaintDetails(complaintId),
      getComplaintTracking(complaintId),
      getOfficersList(),
      getComplaintDuplicates(complaintId),
      getComplaintAttachments(complaintId),
    ]);

    const getData = (result) =>
      result.status === "fulfilled"
        ? result.value?.data?.data || result.value?.data || {}
        : {};

    // Refresh complaint details
    if (results[0].status === "fulfilled") {
      const data = getData(results[0]);

      setComplaint(data);
      setNewStatus(data.status || "");
      setOverridePriority(data.priority || "");
      setOverrideDepartment(data.department_code || "");
      setSelectedOfficer(data.assigned_officer_id || "");
    }

    // Refresh tracking timeline
    if (results[1].status === "fulfilled") {
      const data = getData(results[1]);

      setTimeline(
        (data.events || []).map((event, index) => ({
          id: index + 1,
          title: event.title || "Update",
          actor: event.actor || "System",
          description: event.description,
          time: event.timestamp,
        }))
      );
    }

    // Refresh officers
    if (results[2].status === "fulfilled") {
      const data = getData(results[2]);

      setOfficers(
        (Array.isArray(data) ? data : []).filter(
          (officer) =>
            officer.is_active &&
            String(officer.role).toLowerCase() === "officer"
        )
      );
    }

    // Refresh duplicates
    if (results[3].status === "fulfilled") {
      const data = getData(results[3]);
      setLinkedDuplicates(data.duplicates || []);
    }

    // Refresh attachments
    if (results[4].status === "fulfilled") {
      const data = getData(results[4]);
      setAttachments(data.attachments || []);
    }

    // Report a failed refresh without treating the update itself as failed
    if (results[0].status === "rejected") {
      console.error(
        "Complaint was updated, but refreshing complaint details failed:",
        results[0].reason
      );
      return false;
    }

    return true;
  } catch (error) {
    console.error("Failed to refresh complaint data:", error);
    return false;
  }
};

// 1. ASSIGN OFFICER
const handleAssignOfficer = async () => {
  if (!complaintId || !selectedOfficer) {
    showActionMessage("danger", "Please select an officer.");
    return;
  }

  try {
    setActionLoading((prev) => ({ ...prev, assign: true }));
    setActionMessage({ type: "", text: "" });

    const response = await assignComplaintOfficer(complaintId, {
      officer_id: selectedOfficer,
      assigned_by: ADMIN_NAME,
    });

    const data = response?.data?.data || response?.data || {};

    if (data.status !== "success") {
      throw new Error(data.message || "Unable to assign officer.");
    }

    // Update complaint details without reloading the page
    const assignedOfficer = officers.find(
      (officer) => officer.id === selectedOfficer
    );

    await refreshComplaintData();

showActionMessage(
  "success",
  data.message || "Officer assigned successfully."
);

  } catch (err) {
    console.error("Assign officer failed:", err);

    showActionMessage(
      "danger",
      err?.response?.data?.message ||
        err.message ||
        "Unable to assign officer."
    );
  } finally {
    setActionLoading((prev) => ({ ...prev, assign: false }));
  }
};


// 2. AI OVERRIDE
const handleAIOverride = async (customPayload = null) => {
  if (!complaintId) return;

  // Use custom payload if provided; otherwise use dropdown values.
  const payload = customPayload || {
    new_priority: overridePriority,
    new_department_code: overrideDepartment,
    override_reason: overrideReason.trim(),
    officer_name: "Ahilyanagar Admin",
  };

  if (
    !payload.new_priority ||
    !payload.override_reason?.trim()
  ) {
    showActionMessage("danger", "Please provide priority and override reason.");
    return;
  }

  try {
    setActionLoading((prev) => ({ ...prev, override: true }));
    setActionMessage({ type: "", text: "" });

    const response = await overrideComplaintAI(complaintId, payload);

    const data = response?.data?.data || response?.data || {};

    if (data.status !== "success") {
      throw new Error(data.message || "Unable to override AI decision.");
    }

    await refreshComplaintData();

if (!customPayload) {
  setOverrideReason("");
}

showActionMessage(
  "success",
  data.message || "Complaint priority overridden successfully."
);
  } catch (error) {
    console.error("AI override failed:", error);

    showActionMessage(
      "danger",
      error?.response?.data?.message ||
        error.message ||
        "Unable to override AI decision."
    );
  } finally {
    setActionLoading((prev) => ({ ...prev, override: false }));
  }
};


// 3. UPDATE STATUS
const handleUpdateStatus = async (statusToUpdate) => {
  if (!complaintId) return;

  try {
    setActionLoading((prev) => ({ ...prev, status: true }));
    setActionMessage({ type: "", text: "" });

    const response = await updateComplaintStatus(complaintId, {
      status: statusToUpdate,
      updated_by: "Ahilyanagar Admin",
    });

    const data = response?.data?.data || response?.data || {};

    if (data.status !== "success") {
      throw new Error(data.message || "Unable to update complaint status.");
    }

    await refreshComplaintData();

showActionMessage(
  "success",
  data.message || "Complaint status updated successfully."
);
  } catch (error) {
    console.error("Status update failed:", error);

    showActionMessage(
      "danger",
      error?.response?.data?.message ||
        error.message ||
        "Unable to update complaint status."
    );
  } finally {
    setActionLoading((prev) => ({ ...prev, status: false }));
  }
};


  return (
    <div className="main">
      <Header />
      <Navbar />
      {popup.show && (
  <div
    className={`cdt-toast cdt-toast-${popup.type}`}
    role="alert"
  >
    <span className="cdt-toast-icon">
      {popup.type === "success" ? "✓" : "✕"}
    </span>

    <span>{popup.text}</span>

    <button
      type="button"
      className="cdt-toast-close"
      onClick={() =>
        setPopup({ show: false, type: "", text: "" })
      }
    >
      ×
    </button>
  </div>
)}
      <div className="form-container">
        {/* ---------- Title + Back ---------- */}
        <div className="cdt-head">
          <div>
            <h3 className="cdt-title">{complaint.complaint_id}</h3>
            <p className="cdt-subtitle">{translate("Complaint Details")}</p>
          </div>
          <SaveButton
            type="button"
            text={translate("Back")}
            style={{ width: "100px" }}
            onClick={() => navigate(-1)}
          />
        </div>

   {actionMessage.text && (
  <div
    className={`alert ${
      actionMessage.type === "success"
        ? "alert-success"
        : "alert-danger"
    }`}
    role="alert"
  >
    {actionMessage.text}
  </div>
)}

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
                <span className="cdt-badge">
                  {complaint.status}
                </span>

                {slaBreached && (
                  <span className="cdt-badge cdt-badge-red">
                    <WarnIcon /> {translate("SLA Breached")}
                  </span>
                )}
              </div>
              </div>

              <div className="cdt-field">
                <div className="cdt-label">{translate("Department")}</div>
                <div className="cdt-value"> {complaint.department || "-"}</div>
              </div>

              <div className="cdt-field">
                <div className="cdt-label">{translate("Category")}</div>
              <div className="cdt-value">
                {complaint.parent_category || "-"}

                {complaint.sub_category && (
                  <span className="cdt-sub">
                    {" → "}{complaint.sub_category}
                  </span>
                )}
              </div>
              </div>

              <div className="cdt-field">
                <div className="cdt-label">{translate("Ward")}</div>
                <div className="cdt-badges">
                  <span className="cdt-value">
                    {complaint.ward || "—"}
                  </span>

                  {complaint.ward_needs_review && (
                    <span className="cdt-badge cdt-badge-yellow">
                      {translate("Needs review")}
                    </span>
                  )}
                </div>
              </div>

              <div className="cdt-field">
                <div className="cdt-label">{translate("Assigned Officer")}</div>
               <div className="cdt-value">
              {complaint.assigned_officer_name ||
                translate("Not assigned yet")}
            </div>
              </div>

              <div className="cdt-field">
                <div className="cdt-label cdt-label-strong">
                  {translate("Complaint Description")}
                </div>
               <div className="cdt-desc-box">
              {complaint.description || "-"}
            </div>
              </div>

              <div className="cdt-field">
                <div className="cdt-label">{translate("Location")}</div>
               <div className="cdt-value cdt-value-small">
                  {complaint.address ||
                    translate("Location not detected")}
                </div>
              </div>

              <div className="cdt-field">
                <div className="cdt-label">{translate("Created")}</div>
                <div className="cdt-value cdt-value-small">
                  {formatDate(complaint.created_at)}
                </div>
              </div>

              {/* Linked Duplicates Found */}
<div className="cdt-linked-duplicates">

  <div className="cdt-linked-header">
    <div className="cdt-linked-icon">
      <i className="bi bi-bar-chart-line-fill"></i>
    </div>

    <div>
      <h5 className="cdt-linked-title">
        {translate("Linked Duplicates Found")}
      </h5>

      <p className="cdt-linked-subtitle">
        {linkedDuplicates.length > 0
          ? `The AI automatically detected ${linkedDuplicates.length} other identical complaint(s).`
          : "No linked duplicate complaints found."}
      </p>
    </div>
  </div>

  {linkedDuplicates.length > 0 ? (
    <div className="cdt-linked-list">

      {linkedDuplicates.map((item) => (
        <div
          className="cdt-linked-item"
          key={item.complaint_id}
        >
          <div className="cdt-linked-content">

            <div className="cdt-linked-id">
              {item.complaint_id}
            </div>

            <div className="cdt-linked-description">
              {item.description || "-"}
            </div>

            <div className="cdt-linked-meta">
              <span className="cdt-linked-status">
                {item.status || "-"}
              </span>

              <span className="cdt-linked-date">
                {item.created_at
                  ? new Date(item.created_at).toLocaleDateString("en-IN")
                  : "-"}
              </span>
            </div>

          </div>

          <div className="cdt-linked-score">
            <span className="cdt-linked-score-label">
              {translate("MATCH SCORE")}
            </span>

            <span className="cdt-linked-score-value">
              {item.similarity_score != null
                ? `${(Number(item.similarity_score) * 100).toFixed(0)}%`
                : "N/A"}
            </span>
          </div>

        </div>
      ))}

    </div>
  ) : (
    <p className="cdt-empty-duplicates">
      {translate("No linked duplicates found.")}
    </p>
  )}

</div>
            </div>
          </div>

          {/* ================= RIGHT COLUMN ================= */}
          <div className="col-12 col-lg-4">
            {/* AI Analysis */}
            <div className="cdt-card">
            <h5 className="cdt-card-title">
              {translate("AI Analysis")}
            </h5>

            <div className="cdt-field">
              <div className="cdt-label">
                {translate("Priority")}
              </div>

              <span className={priorityClass}>
                {aiAnalysis.priority}
              </span>
            </div>

            <div className="cdt-field">
              <div className="cdt-label">
                {translate("Score")}
              </div>

              <div className="cdt-value">
                {aiAnalysis.score}
              </div>
            </div>

            <div className="cdt-field mb-0">
              <div className="cdt-label">
                {translate("Reasoning")}
              </div>

              <div className="cdt-reasoning">
                {aiAnalysis.reasoning}
              </div>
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
  <option value="">
    {translate("Select Status")}
  </option>

  {statusOptions.map((status) => (
    <option
      key={status.value}
      value={status.value}
    >
      {status.label}
    </option>
  ))}
</select>
              <div className="cdt-btn-gap">
                <SaveButton
  type="button"
  text={
    actionLoading.status
      ? translate("Updating...")
      : translate("Update Status")
  }
  style={{ width: "100%" }}
  onClick={() => handleUpdateStatus(newStatus)}
  disabled={actionLoading.status || !newStatus}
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
          <option value="">
            {translate("Priority")}
          </option>

          {priorityOptions.map((priority) => (
            <option
              key={priority.value}
              value={priority.value}
            >
              {priority.label}
            </option>
          ))}
        </select>

           <select
            className="cdt-select cdt-gap-top"
            value={overrideDepartment}
            onChange={(e) => setOverrideDepartment(e.target.value)}
          >
            <option value="">
              {translate("Department")}
            </option>

            {departmentOptions.map((department) => (
              <option
                key={department.value}
                value={department.code}
              >
                {department.label}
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
                  text={
                    actionLoading.override
                      ? translate("Saving...")
                      : translate("Save Override")
                  }
                  style={{ width: "100%" }}
                  onClick={() => handleAIOverride()}
                  disabled={
                    actionLoading.override ||
                    !overridePriority ||
                    !overrideDepartment ||
                    !overrideReason.trim()
                  }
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
  <option value="">
    {translate("Select officer")}
  </option>

  {officers.map((officer) => (
    <option key={officer.id} value={officer.id}>
      {officer.name}
      {officer.department_name
        ? ` - ${officer.department_name}`
        : ""}
    </option>
  ))}
</select>
              <div className="cdt-btn-gap">
                <SaveButton
  type="button"
  text={
    actionLoading.assign
      ? translate("Assigning...")
      : translate("Assign Complaint")
  }
  style={{ width: "100%" }}
  onClick={handleAssignOfficer}
  disabled={actionLoading.assign || !selectedOfficer}
/>
              </div>
            </div>
          </div>
        </div>

       {/* ================= Officer Actions ================= */}
<div className="cdt-card">
  <h5 className="cdt-card-title">
    {translate("Officer Actions")}
  </h5>

  <div className="cdt-actions">
    {/* Blue - Mark In Progress */}
    <SaveButton
      type="button"
      text={
        actionLoading.status
          ? translate("Updating...")
          : translate("Mark In Progress")
      }
      className="btn-primary"
      style={{ width: "170px", backgroundColor: "#0d6efd", borderColor: "#0d6efd" }}
      onClick={() => handleUpdateStatus("In Progress")}
      disabled={actionLoading.status}
    />

    {/* Green - Resolve Complaint */}
    <SaveButton
      type="button"
      text={
        actionLoading.status
          ? translate("Updating...")
          : translate("Resolve Complaint")
      }
      className="btn-success"
      style={{ width: "170px", backgroundColor: "#198754", borderColor: "#198754" }}
      onClick={() => handleUpdateStatus("Resolved")}
      disabled={actionLoading.status}
    />

    {/* Orange - Override Priority */}
    <SaveButton
      type="button"
      text={
        actionLoading.override
          ? translate("Updating...")
          : translate("Override Priority")
      }
      className="btn-warning"
      style={{ width: "170px", backgroundColor: "#fd7e14", borderColor: "#fd7e14", color: "#fff" }}
      onClick={() =>
        handleAIOverride({
          new_priority: "Critical",
          override_reason: "Manual review required",
          officer_name: "Ahilyanagar Admin",
        })
      }
      disabled={actionLoading.override}
    />
  </div>
</div>

        {/* ================= Evidence & Attachments ================= */}
        
<div className="cdt-card">
  <h5 className="cdt-card-title">
    {translate("Evidence & Attachments")}
  </h5>

  {attachments.length > 0 ? (
    attachments.map((file) => (
      <div className="cdt-audio-card" key={file.id}>

        <div className="cdt-audio-head">
          <span>
            {file.original_filename || "Attachment"}
          </span>

          <a
            href={file.storage_url}
            target="_blank"
            rel="noreferrer"
            className="cdt-link"
          >
            {translate("Open in new tab")}
          </a>
        </div>

        {file.file_type === "audio" ? (
          <audio
            controls
            src={file.storage_url}
            className="cdt-audio"
          />
        ) : file.file_type === "image" ? (
          <img
            src={file.storage_url}
            alt={file.original_filename || "Complaint evidence"}
            style={{
              width: "100%",
              maxWidth: "350px",
              maxHeight: "250px",
              objectFit: "contain",
              borderRadius: "8px",
            }}
          />
        ) : (
          <a
            href={file.storage_url}
            target="_blank"
            rel="noreferrer"
          >
            View attachment
          </a>
        )}

        {file.transcript && (
          <div className="cdt-transcript">
            <div className="cdt-transcript-label">
              {translate("Transcript")}
            </div>

            <div className="cdt-transcript-text">
              {file.transcript}
            </div>
          </div>
        )}

      </div>
    ))
  ) : (
    <p>No attachments available.</p>
  )}
</div>


        {/* ================= Tracking Timeline ================= */}
       
      <div className="cdt-card">
        <h5 className="cdt-card-title">
          {translate("Tracking Timeline")}
        </h5>

        <div className="cdt-timeline">
          {timeline.length > 0 ? (
            timeline.map((t) => (
              <div className="cdt-timeline-item" key={t.id}>
                <span className="cdt-timeline-dot" />

                <div className="cdt-timeline-box">
                  <div className="cdt-timeline-title">
                    {t.title}
                  </div>

                  {t.description && (
                    <div>{t.description}</div>
                  )}

                  <div className="cdt-timeline-meta">
                    <span>{t.actor}</span>
                    <span>{formatDate(t.time)}</span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p>No tracking history available.</p>
          )}
        </div>
      </div>


        {/* ================= Similar Complaints ================= */}
        
      {/* Similar Complaints - Search API */}

<div className="cdt-card">
  <h5 className="cdt-card-title">
    {translate("Similar Complaints")}
  </h5>

  {similarComplaints.length > 0 ? (
    similarComplaints.map((item) => (
      <div
        className="cdt-similar-item"
        key={item.complaint_id}
      >
        <div className="cdt-similar-id">
          {item.complaint_id}
        </div>

        <div className="cdt-similar-text">
          {item.title || item.original_text || "-"}
        </div>

        <div className="cdt-timeline-meta">
          <span>{item.category || "-"}</span>
          <span>{item.priority || "-"}</span>
          <span>{item.status || "-"}</span>
        </div>

        <div className="cdt-timeline-meta">
          <span>{item.ward || "-"}</span>
          <span>{item.location || "-"}</span>
          <span>{item.date || "-"}</span>
        </div>

        {item.score != null && (
          <div className="cdt-timeline-meta">
            <span>
              Score: {item.score}
            </span>
          </div>
        )}
      </div>
    ))
  ) : (
    <p>No similar complaints found.</p>
  )}
</div>

      </div>
    </div>
  );
};

export default FrmComplaintDetailsAi;
