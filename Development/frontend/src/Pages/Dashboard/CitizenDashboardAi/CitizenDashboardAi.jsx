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
import "./CitizenDashboardAi.css";
// import { getCitizenComplaintAiData } from "../../../aiComplaintApi";
import { useLoader } from "../../../Context/LoaderContext";

// ---------- STATIC DUMMY DATA (UI only, replace with API later) ----------
const statsData = [
  { key: "Total", value: 4 },
  { key: "Open", value: 4 },
  { key: "Assigned", value: 0 },
  { key: "In Progress", value: 0 },
  { key: "Resolved", value: 0 },
];

const recentComplaints = [
  { complaintNo: "CMP-2026-00058", dept: "Water Supply", status: "OPEN" },
  { complaintNo: "CMP-2026-00057", dept: "Water Supply", status: "OPEN" },
  { complaintNo: "CMP-2026-00056", dept: "Water Supply", status: "OPEN" },
];

const notificationsData = [
  {
    id: 1,
    title: "Complaint Registered",
    message: "Complaint registered. ID: CMP-2026-00058",
    time: "12/8/2026, 3:10:57 PM",
  },
  {
    id: 2,
    title: "Attachment Added",
    message:
      "Attachment Received Complaint ID: CMP-2026-00058 File: water_leakage.png The attachment has been successfully added to your complaint.",
    time: "12/8/2026, 3:10:49 PM",
  },
  {
    id: 3,
    title: "Attachment Added",
    message:
      "Attachment Received Complaint ID: CMP-2026-00058 File: voice-note.webm The attachment has been successfully added to your complaint.",
    time: "12/8/2026, 3:10:41 PM",
  },
];
// -------------------------------------------------------------------------

const CitizenDashboardAi = () => {
  const { translate } = useLanguage();
  const { setLoading } = useLoader();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [complaintId, setComplaintId] = useState("");

  const userName = user?.name || "Citizen";

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // write axios api code here 
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData()
  }, [])

  return (
    <div className="main">
      <Header />
      <Navbar />
      <div className="form-container">
        {/* ---------- Greeting + Register button ---------- */}
        <div className="cd-card cd-greeting">
          <div>
            <h4 className="cd-greeting-title">{translate("Good Morning")}</h4>
            <p className="cd-greeting-sub">
              {translate("Welcome")}, {userName}
            </p>
          </div>
          <SaveButton
            type="button"
            text={translate("Register Complaint")}
            style={{ width: "180px" }}
            onClick={() => {}}
          />
        </div>

        {/* ---------- Summary stats ---------- */}
        <div className="row g-3 cd-stats-row">
          {statsData.map((stat) => (
            <div className="col-12 col-sm-6 col-lg" key={stat.key}>
              <div className="cd-card cd-stat">
                <span className="cd-stat-label">{translate(stat.key)}</span>
                <span className="cd-stat-value">{stat.value}</span>
              </div>
            </div>
          ))}
        </div>

        {/* ---------- Track Complaint + Notifications ---------- */}
        <div className="row g-3">
          {/* Track Complaint */}
          <div className="col-12 col-lg-8">
            <div className="cd-card cd-panel">
              <h5 className="cd-panel-title">{translate("Track Complaint")}</h5>
              <p className="cd-panel-sub">
                {translate(
                  "Enter your Complaint ID or select a recent one to track its progress.",
                )}
              </p>
              <hr />

              <Formik initialValues={{ complaintId: "" }} onSubmit={() => {}}>
                <Form>
                  <div className="row g-3 align-items-end">
                    <div className="col-12 col-md-8">
                      <Label
                        className="label1"
                        text={<span>{translate("Complaint ID")} :</span>}
                      />
                      <Field
                        name="complaintId"
                        component={InputField}
                        placeholder={translate(
                          "Enter Complaint ID (e.g. COMP-123456)",
                        )}
                        className="form-control"
                        onChange={(e) => setComplaintId(e.target.value)}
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
              </Formik>

              <p className="cd-recent-title">
                {translate("Or select from recent")} :
              </p>

              <div className="cd-recent-list">
                {recentComplaints.map((item) => (
                  <div className="cd-recent-item" key={item.complaintNo}>
                    <div>
                      <div className="cd-recent-no">{item.complaintNo}</div>
                      <div className="cd-recent-dept">{item.dept}</div>
                    </div>
                    <span className="cd-badge">{item.status}</span>
                  </div>
                ))}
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
                <span className="cd-view-all">{translate("View All")}</span>
              </div>
              <hr />
              <div className="cd-notif-list">
                {notificationsData.map((n) => (
                  <div className="cd-notif-item" key={n.id}>
                    <div className="cd-notif-title">{n.title}</div>
                    <div className="cd-notif-msg">{n.message}</div>
                    <div className="cd-notif-time">{n.time}</div>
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

export default CitizenDashboardAi;
