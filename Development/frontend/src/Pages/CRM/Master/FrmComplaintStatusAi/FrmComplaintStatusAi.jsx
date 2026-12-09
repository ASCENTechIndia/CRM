import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import { useLanguage } from "../../../../Context/LanguageProvider";
import { getComplaintStatusAi } from "../../../../../aiComplaintApi";
import "./FrmComplaintStatusAi.css";

const COMPLAINT_ID = "CMP-2026-00062";

// Change these to your real route paths
const ROUTES = {
  viewComplaint: "/Transactions/FrmCitizenDashboardStatusAi",
  submitAnother: "/Transactions/FrmAIComplaintEntry",
  dashboard: "/Transactions/FrmCitizenDashboardAi",
};
// ------------------------------------------

const getResponseData = (response) =>
  response?.data?.data || response?.data || {};

const CheckIcon = () => (
  <svg
    width="28"
    height="28"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const FrmComplaintStatusAi = () => {
  const { translate } = useLanguage();
  const navigate = useNavigate();
  console.log("complaint page")

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getComplaintStatusAi(COMPLAINT_ID);
        console.log("complaint response :", response)
        setComplaint(getResponseData(response));
      } catch (err) {
        console.error("Complaint status error:", err);
        setError(
          err?.response?.data?.message ||
            "Unable to fetch complaint details. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };
    console.log("claling")
    fetchStatus();
  }, []);

  const detailRows = complaint
    ? [
        { label: "Initial Status", value: complaint.status },
        { label: "AI Categorization", value: complaint.parent_category },
        { label: "Assigned Department", value: complaint.department },
        { label: "Ward", value: complaint.ward },
        { label: "Priority", value: complaint.priority },
        {
          label: "Estimated Resolution",
          value:
            complaint.estimated_resolution_hours != null
              ? `${complaint.estimated_resolution_hours} hours`
              : null,
        },
      ]
    : [];

  return (
    <div className="main">
      <Header />
      <Navbar />
      <div className="form-container">
        <div className="cr-wrapper">
          <div className="cr-card">
            {loading && <p className="cr-message">{translate("Loading...")}</p>}

            {!loading && error && <div className="cr-alert-error">{error}</div>}

            {!loading && complaint && (
              <>
                {/* Success header */}
                <div className="cr-head">
                  <span className="cr-check">
                    <CheckIcon />
                  </span>
                  <h4 className="cr-title">
                    {translate("Complaint Submitted Successfully!")}
                  </h4>
                  <p className="cr-subtitle">
                    {translate(
                      "Keep the ID below to track the status of your complaint.",
                    )}
                  </p>
                </div>

                {/* Complaint ID box */}
                <div className="cr-id-box">
                  <div className="cr-id-label">{translate("Complaint ID")}</div>
                  <div className="cr-id-value">{complaint.complaint_id}</div>
                </div>

                <hr className="cr-divider" />

                {/* Details */}
                <div className="cr-details">
                  {detailRows.map((row) => (
                    <div className="cr-row" key={row.label}>
                      <span className="cr-row-label">
                        {translate(row.label)}:
                      </span>
                      <span className="cr-row-value">{row.value || "-"}</span>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="cr-actions">
                  <SaveButton
                    type="button"
                    text={translate("View Complaint")}
                    style={{ width: "100%" }}
                    onClick={() =>
                      navigate(ROUTES.viewComplaint, {
                        state: { complaintId: complaint.complaint_id },
                      })
                    }
                  />
                  <SaveButton
                    type="button"
                    text={translate("Submit Another Complaint")}
                    style={{ width: "100%" }}
                    onClick={() => navigate(ROUTES.submitAnother)}
                  />
                  <SaveButton
                    type="button"
                    text={translate("Go to Dashboard")}
                    style={{ width: "100%" }}
                    onClick={() => navigate(ROUTES.dashboard)}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FrmComplaintStatusAi;
