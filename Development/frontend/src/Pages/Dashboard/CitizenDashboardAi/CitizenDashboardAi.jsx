
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Formik, Form, Field } from "formik";

import Navbar from "../../../HOC/Navbar/Navbar";
import Header from "../../../HOC/Header/Header";
import Label from "../../../Components/Label/Label";
import SaveButton from "../../../Components/Buttons_save/Savebutton";
import InputField from "../../../Components/InputField/InputField";

import { useLanguage } from "../../../Context/LanguageProvider";
import { useAuth } from "../../../Context/AuthContext";
import { useLoader } from "../../../Context/LoaderContext";

import {
  getCitizenComplaintAiData,
} from "../../../../aiComplaintApi";

import "./CitizenDashboardAi.css";

const CitizenDashboardAi = () => {
  const { translate } = useLanguage();
  const { setLoading } = useLoader();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState(null);
  const [statsData, setStatsData] = useState([]);
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [notificationsData, setNotificationsData] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");

  const userName =
    dashboardData?.citizen_name ||
    user?.name ||
    "Citizen";

  // Format API date
  const formatDateTime = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "-";

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  };

  // Fetch Citizen Dashboard API
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const response = await getCitizenComplaintAiData();

      const data = response?.data || {};

      setDashboardData(data);

      // Summary Statistics
      const stats = data?.stats || {};

      setStatsData([
        {
          key: "Total",
          value: stats.total_complaints ?? 0,
        },
        {
          key: "Open",
          value: stats.open_complaints ?? 0,
        },
        {
          key: "Assigned",
          value: stats.assigned_complaints ?? 0,
        },
        {
          key: "In Progress",
          value: stats.in_progress_complaints ?? 0,
        },
        {
          key: "Resolved",
          value: stats.resolved_complaints ?? 0,
        },
      ]);

      // Recent Complaints
      setRecentComplaints(
        Array.isArray(data?.recent_complaints)
          ? data.recent_complaints
          : []
      );

      // Recent Notifications
      setNotificationsData(
        Array.isArray(data?.recent_notifications)
          ? data.recent_notifications
          : []
      );
    } catch (error) {
      console.error("Citizen Dashboard API Error:", error);

      setErrorMessage(
        error?.response?.data?.message ||
          "Unable to load dashboard data. Please try again."
      );

      setStatsData([]);
      setRecentComplaints([]);
      setNotificationsData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Register Complaint
  const handleRegisterComplaint = () => {
    navigate("/citizen/FrmComplaintEntry-ai");
  };

  // Track Complaint
  const handleTrackComplaint = (values) => {
    const id = values.complaintId?.trim();

    if (!id) return;

    navigate("/citizen/citizen-status-ai", {
      state: {
        complaintId: id,
      },
    });
  };

  // Track recent complaint
  const handleRecentComplaintClick = (complaintId) => {
    if (!complaintId) return;

    navigate("/AIComplaintStatus", {
      state: {
        complaintId,
      },
    });
  };

  return (
    <div className="main">
      <Header />
      <Navbar />

      <div className="form-container">

        {/* Greeting + Register Button */}
        <div className="cd-card cd-greeting">
  <div>
    <h4 className="cd-greeting-title">
      {translate("Good Morning")}
    </h4>

    <p className="cd-greeting-sub">
      {translate("Welcome")}, {userName}
    </p>
  </div>

  <div className="cd-greeting-actions">
    <SaveButton
      type="button"
      text={translate("Register Complaint")}
      style={{ width: "180px" }}
      onClick={handleRegisterComplaint}
    />

    <button
      type="button"
      className="cd-view-complaint-btn"
      onClick={() => navigate("/citizen/my-complaint")}
    >
      <i className="bi bi-eye me-2"></i>
      {translate("View Complaints")}
    </button>
  </div>
</div>

        {/* Error Message */}
        {errorMessage && (
          <div className="alert alert-danger mt-3" role="alert">
            {errorMessage}

            <button
              type="button"
              className="btn btn-sm btn-outline-danger ms-3"
              onClick={fetchDashboardData}
            >
              Retry
            </button>
          </div>
        )}

        {/* Summary Statistics */}
        <div className="row g-3 cd-stats-row">
          {statsData.map((stat) => (
            <div
              className="col-12 col-sm-6 col-lg"
              key={stat.key}
            >
              <div className="cd-card cd-stat">
                <span className="cd-stat-label">
                  {translate(stat.key)}
                </span>

                <span className="cd-stat-value">
                  {stat.value}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Track Complaint + Notifications */}
        <div className="row g-3">

          {/* Track Complaint */}
          <div className="col-12 col-lg-8">
            <div className="cd-card cd-panel">

              <h5 className="cd-panel-title">
                {translate("Track Complaint")}
              </h5>

              <p className="cd-panel-sub">
                {translate(
                  "Enter your Complaint ID or select a recent one to track its progress."
                )}
              </p>

              <hr />

              <Formik
                initialValues={{
                  complaintId: "",
                }}
                onSubmit={handleTrackComplaint}
              >
                {({ setFieldValue }) => (
                  <Form>
                    <div className="row g-3 align-items-end">

                      <div className="col-12 col-md-8">
                        <Label
                          className="label1"
                          text={
                            <span>
                              {translate("Complaint ID")} :
                            </span>
                          }
                        />

                        <Field
                          name="complaintId"
                          component={InputField}
                          placeholder={translate(
                            "Enter Complaint ID (e.g. CMP-2026-00059)"
                          )}
                          className="form-control"
                        />
                      </div>

                      <div className="col-12 col-md-4">
                        <div className="button-group">
                          <SaveButton
                            type="submit"
                            text={translate("Track Status")}
                            style={{ width: "150px" }}
                          />
                        </div>
                      </div>

                    </div>
                  </Form>
                )}
              </Formik>

              {/* Recent Complaints */}
              <p className="cd-recent-title">
                {translate("Or select from recent")} :
              </p>

              <div className="cd-recent-list">

                {recentComplaints.length > 0 ? (
                  recentComplaints.map((item) => (
                    <div
                      className="cd-recent-item"
                      key={item.id || item.complaint_id}
                      onClick={() =>
                        handleRecentComplaintClick(item.complaint_id)
                      }
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleRecentComplaintClick(item.complaint_id);
                        }
                      }}
                    >
                      <div>
                        <div className="cd-recent-no">
                          {item.complaint_id || "-"}
                        </div>

                        <div className="cd-recent-dept">
                          {item.department ||
                            item.parent_category ||
                            item.sub_category ||
                            "-"}
                        </div>

                        <small className="text-muted">
                          {formatDateTime(item.created_at)}
                        </small>
                      </div>

                      <span className="cd-badge">
                        {item.status || "-"}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-muted text-center py-3 mb-0">
                    {translate("No recent complaints found")}
                  </p>
                )}

              </div>
            </div>
          </div>

          {/* Notifications */}
          <div className="col-12 col-lg-4">
            <div className="cd-card cd-panel cd-notif-panel">

              <div className="cd-notif-header">
                <h5 className="cd-panel-title mb-0">
                  {translate("Notifications")}
                </h5>

                <span className="cd-view-all">
                  {translate("View All")}
                </span>
              </div>

              <hr />

              <div className="cd-notif-list">

                {notificationsData.length > 0 ? (
                  notificationsData.map((n) => (
                    <div
                      className="cd-notif-item"
                      key={n.id}
                    >
                      <div className="cd-notif-title">
                        {n.title || "-"}
                      </div>

                      <div className="cd-notif-msg">
                        {n.message || "-"}
                      </div>

                      <div className="cd-notif-time">
                        {formatDateTime(n.created_at)}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-muted text-center py-3 mb-0">
                    {translate("No notifications found")}
                  </p>
                )}

              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default CitizenDashboardAi;
