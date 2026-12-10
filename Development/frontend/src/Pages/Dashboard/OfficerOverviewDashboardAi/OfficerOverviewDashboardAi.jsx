import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { setOptions, importLibrary } from "@googlemaps/js-api-loader";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import Navbar from "../../../HOC/Navbar/Navbar";
import Header from "../../../HOC/Header/Header";
import SaveButton from "../../../Components/Buttons_save/Savebutton";
import { useLanguage } from "../../../Context/LanguageProvider";
import { useLoader } from "../../../Context/LoaderContext";
import {
  getOverviewDashboardData,
  getComplaintsQueueList,
} from "../../../../aiComplaintApi";
import "./OfficerOverviewDashboardAi.css";

// Change these to your real route paths
const ROUTES = {
  queue: "/Transactions/FrmComplaintQueue",
  details: "/Transactions/FrmComplaintDetailsAi",
};

// Period buttons: days = 0 means "All time"
const PERIODS = [
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
  { label: "3 months", days: 90 },
  { label: "All time", days: 0 },
];

// Chart colors (change here to match your theme)
const CHART_ACCENT = "#2f6f62";
const PRIORITY_COLORS = {
  Critical: "#d9363e",
  High: "#e07b00",
  Medium: "#1f7ac4",
  Low: "#2e9d4f",
};
const DEPARTMENT_COLORS = [
  "#2f6f62",
  "#1f7ac4",
  "#e07b00",
  "#d9363e",
  "#2e9d4f",
  "#7a5af8",
];

// ---------- Google Maps ----------
const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
const DEFAULT_MAP_CENTER = { lat: 19.0948, lng: 74.748 }; // Ahilyanagar
let mapsOptionsSet = false;

const loadGoogleMaps = async () => {
  if (!GOOGLE_MAPS_API_KEY) {
    throw new Error(
      "Google Maps API key is missing. Configure VITE_GOOGLE_MAPS_API_KEY.",
    );
  }

  if (!mapsOptionsSet) {
    setOptions({ key: GOOGLE_MAPS_API_KEY, v: "weekly" });
    mapsOptionsSet = true;
  }

  return importLibrary("maps");
};

// Circle color by how busy the ward is compared to the busiest ward
const getIntensityColor = (count, maxCount) => {
  const ratio = maxCount ? count / maxCount : 0;
  if (ratio >= 0.66) return "#d9363e"; // high volume
  if (ratio >= 0.33) return "#e07b00"; // medium
  return "#1f7ac4"; // low intensity
};
// ---------------------------------

const getResponseData = (response) =>
  response?.data?.data || response?.data || {};

// "2026-11-17" -> "17 Nov" (no timezone shift)
const formatChartDate = (value) => {
  const [y, m, d] = String(value).split("-").map(Number);
  if (!y || !m || !d) return value;
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
};

// "Ward No. 13" -> "W13"
const shortWard = (name = "") => name.replace(/ward no\.?\s*/i, "W");

const CLOSED_STATUSES = ["Resolved", "Closed", "Rejected"];

const formatDuration = (ms) => {
  const totalMinutes = Math.floor(Math.abs(ms) / 60000);
  return `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`;
};

// Time left (or overdue) based on created_at + estimated_resolution_hours
const getSla = (item) => {
  if (CLOSED_STATUSES.includes(item.status)) return null;
  if (item.estimated_resolution_hours == null || !item.created_at) return null;

  const due =
    new Date(item.created_at).getTime() +
    Number(item.estimated_resolution_hours) * 60 * 60 * 1000;
  const diff = due - Date.now();

  return diff >= 0
    ? { overdue: false, text: formatDuration(diff) }
    : { overdue: true, text: `Overdue by ${formatDuration(diff)}` };
};

// Small inline icons
const ClockIcon = () => (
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
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const SearchIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

// Legend used under the pie / donut charts
const ChartLegend = ({ items }) => (
  <div className="od-legend">
    {items.map((item) => (
      <span className="od-legend-item" key={item.name}>
        <i className="od-dot" style={{ background: item.color }} />
        {item.name} · {item.value}
      </span>
    ))}
  </div>
);

const OfficerOverviewDashboardAi = () => {
  const { translate } = useLanguage();
  const { setLoading } = useLoader();
  const navigate = useNavigate();

  // Find complaint (UI only for now)
  const [findId, setFindId] = useState("");

  // Dashboard data
  const [days, setDays] = useState(0); // 0 = All time
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const statsRequestRef = useRef(0);

  // Recent intake tickets
  const [recentTickets, setRecentTickets] = useState([]);

  // Map
  const mapElementRef = useRef(null);
  const mapRef = useRef(null);
  const overlaysRef = useRef([]);
  const infoWindowRef = useRef(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState("");

  // ---------- Load dashboard stats (on load + when the period changes) ----------
  useEffect(() => {
    const fetchStats = async () => {
      const requestId = ++statsRequestRef.current;

      try {
        setLoading(true);
        setError("");

        const response = await getOverviewDashboardData({ days });
        const data = getResponseData(response);

        if (requestId !== statsRequestRef.current) return;
        setStats(data);
      } catch (err) {
        if (requestId !== statsRequestRef.current) return;

        console.error("Failed to load dashboard:", err);
        setError(
          err?.response?.data?.message ||
            "Unable to load dashboard data. Please try again.",
        );
      } finally {
        if (requestId === statsRequestRef.current) setLoading(false);
      }
    };

    fetchStats();
  }, [days]);

  // ---------- Load recent intake tickets (once) ----------
  useEffect(() => {
    const fetchRecent = async () => {
      try {
        const response = await getComplaintsQueueList({});
        const data = getResponseData(response);
        setRecentTickets(Array.isArray(data.items) ? data.items : []);
      } catch (err) {
        console.error("Failed to load recent tickets:", err);
      }
    };

    fetchRecent();
  }, []);

  // ---------- Create the map once ----------
  useEffect(() => {
    let cancelled = false;

    loadGoogleMaps()
      .then(({ Map }) => {
        if (cancelled || !mapElementRef.current) return;

        mapRef.current = new Map(mapElementRef.current, {
          center: DEFAULT_MAP_CENTER,
          zoom: 12,
          mapTypeControl: true,
          streetViewControl: false,
          fullscreenControl: true,
        });
        infoWindowRef.current = new window.google.maps.InfoWindow();
        setMapReady(true);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Google Maps load error:", err);
        setMapError(
          err?.message ||
            "Unable to load Google Maps. Check your API key, billing, and enabled APIs.",
        );
      });

    return () => {
      cancelled = true;
      overlaysRef.current.forEach((overlay) => overlay.setMap(null));
      overlaysRef.current = [];
      mapRef.current = null;
    };
  }, []);

  // ---------- Draw ward circles + complaint pins ----------
  const wards = stats?.ward_distribution || [];

  useEffect(() => {
    if (!mapReady || !mapRef.current) return;

    const google = window.google;
    const map = mapRef.current;

    // Remove the previous overlays
    overlaysRef.current.forEach((overlay) => overlay.setMap(null));
    overlaysRef.current = [];

    const bounds = new google.maps.LatLngBounds();
    let hasPoints = false;
    const maxCount = Math.max(0, ...wards.map((w) => w.count));

    // Circles = assigned ward (radius from the API)
    wards.forEach((ward) => {
      if (ward.latitude == null || ward.longitude == null) return;

      const color = getIntensityColor(ward.count, maxCount);
      const circle = new google.maps.Circle({
        map,
        center: { lat: ward.latitude, lng: ward.longitude },
        radius: ward.radius_m || 800,
        fillColor: color,
        fillOpacity: 0.3,
        strokeColor: color,
        strokeOpacity: 0.8,
        strokeWeight: 1,
      });

      circle.addListener("click", () => {
        infoWindowRef.current.setContent(
          `<strong>${ward.ward_name}</strong><br/>${ward.count} complaints`,
        );
        infoWindowRef.current.setPosition(circle.getCenter());
        infoWindowRef.current.open(map);
      });

      overlaysRef.current.push(circle);
      bounds.union(circle.getBounds());
      hasPoints = true;
    });

    // Pins = complaints that have a GPS point
    recentTickets.forEach((ticket) => {
      const lat = Number(ticket.latitude);
      const lng = Number(ticket.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
      if (ticket.latitude == null || ticket.longitude == null) return;

      const marker = new google.maps.Marker({
        map,
        position: { lat, lng },
        title: ticket.complaint_id,
      });

      marker.addListener("click", () => {
        infoWindowRef.current.setContent(
          `<strong>${ticket.complaint_id}</strong><br/>${
            ticket.parent_category || ""
          }`,
        );
        infoWindowRef.current.open(map, marker);
      });

      overlaysRef.current.push(marker);
      bounds.extend({ lat, lng });
      hasPoints = true;
    });

    if (hasPoints) {
      map.fitBounds(bounds, 40);
      // Don't zoom in too far when there is only one small area
      google.maps.event.addListenerOnce(map, "idle", () => {
        if (map.getZoom() > 15) map.setZoom(15);
      });
    }
  }, [mapReady, stats, recentTickets]);

  // ---------- Data prepared for the charts ----------
  const intakeData = (stats?.intake_over_time || []).map((row) => ({
    label: formatChartDate(row.date),
    count: row.count,
  }));

  const wardBarData = [...wards]
    .sort((a, b) => b.count - a.count)
    .map((w) => ({ label: shortWard(w.ward_name), count: w.count }));

  const departmentData = (stats?.department_load || []).map((d, i) => ({
    name: d.department_name,
    value: d.active_complaints,
    color: DEPARTMENT_COLORS[i % DEPARTMENT_COLORS.length],
  }));

  const priorityData = (stats?.priority_distribution || []).map((p) => ({
    name: p.priority,
    value: p.count,
    color: PRIORITY_COLORS[p.priority] || "#94a3b8",
  }));

  const statCards = [
    {
      label: "Total Complaints",
      value: stats?.total_complaints,
      note: "All complaints",
    },
    {
      label: "Open Queue",
      value: stats?.open_complaints,
      note: "Pending initial action",
    },
    {
      label: "In Progress",
      value: stats?.in_progress_complaints,
      note: "Active field work",
    },
    {
      label: "Critical Priority",
      value: stats?.critical_open,
      note: "Public safety alerts",
    },
    {
      label: "SLA Overdue",
      value: stats?.sla_risk_count,
      note: "Past resolution deadline",
    },
  ];

  const activePeriod = PERIODS.find((p) => p.days === days);

  return (
    <div className="main">
      <Header />
      <Navbar />
      <div className="form-container">
        {/* ---------- Title + Find complaint ---------- */}
        <div className="od-head">
          <div>
            <h3 className="od-title">{translate("Overview Dashboard")}</h3>
            <p className="od-subtitle">
              {translate(
                "Live indicators, AI routing accuracy, and municipal workload distribution.",
              )}
            </p>
          </div>

          <div className="od-find">
            <span className="od-find-icon">
              <SearchIcon />
            </span>
            <input
              type="text"
              className="od-find-input"
              value={findId}
              onChange={(e) => setFindId(e.target.value)}
              placeholder={translate("Complaint ID")}
            />
            <SaveButton
              type="button"
              text={translate("Find")}
              style={{ width: "80px" }}
              onClick={() => {
                navigate("/officer/complaint-details", {
                  state: {
                    complaint: { complaint_id: findId },
                  },
                });
              }}
            />
          </div>
        </div>

        {error && <div className="od-alert-error">{error}</div>}

        {/* ---------- Stat cards ---------- */}
        <div className="row g-3 od-stats-row">
          {statCards.map((card) => (
            <div className="col-12 col-sm-6 col-lg" key={card.label}>
              <div className="od-card od-stat">
                <div className="od-stat-label">{translate(card.label)}</div>
                <div className="od-stat-value">{card.value ?? "-"}</div>
                <div className="od-stat-note">{translate(card.note)}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ---------- Complaint locations (map) ---------- */}
        <div className="od-card od-section">
          <h5 className="od-section-title">
            {translate("Complaint Locations")}
          </h5>
          <p className="od-section-sub">
            {translate("Wards from description or GPS · radius shows volume")}
          </p>

          {mapError && <div className="od-alert-error">{mapError}</div>}
          <div ref={mapElementRef} className="od-map" />

          <div className="od-map-legend">
            <span>
              <i className="od-dot" style={{ background: "#1f7ac4" }} />
              {translate("Low intensity")}
            </span>
            <span>
              <i className="od-dot" style={{ background: "#e07b00" }} />
              {translate("Medium")}
            </span>
            <span>
              <i className="od-dot" style={{ background: "#d9363e" }} />
              {translate("High volume ward")}
            </span>
            <span className="od-map-note">
              {translate("Pin = citizen GPS · Circle = assigned ward")}
            </span>
          </div>
        </div>

        {/* ---------- Recent intake tickets ---------- */}
        <div className="od-card od-section">
          <div className="od-section-head">
            <h5 className="od-section-title mb-0">
              {translate("Recent Intake Tickets")}
            </h5>
            <button
              type="button"
              className="od-link-btn"
              onClick={() => navigate(ROUTES.queue)}
            >
              {translate("View Entire Queue")} →
            </button>
          </div>

          <div className="od-recent-list">
            {recentTickets.length === 0 ? (
              <p className="od-empty">{translate("No data Found.")}</p>
            ) : (
              recentTickets.map((item) => {
                const sla = getSla(item);

                return (
                  <div
                    className="od-recent-item"
                    key={item.id || item.complaint_id}
                    onClick={() =>
                      navigate(ROUTES.details, { state: { complaint: item } })
                    }
                  >
                    <div>
                      <div className="od-recent-top">
                        <span className="od-id">{item.complaint_id}</span>
                        <span
                          className={`od-priority od-priority-${String(
                            item.priority || "",
                          ).toLowerCase()}`}
                        >
                          {item.priority}
                        </span>
                        <span className="od-date">
                          {item.created_at
                            ? new Date(item.created_at).toLocaleDateString(
                                "en-GB",
                              )
                            : ""}
                        </span>
                      </div>
                      <div className="od-recent-category">
                        {item.parent_category}
                      </div>
                      <div className="od-recent-ward">{item.ward || "-"}</div>
                    </div>

                    <div className="od-recent-right">
                      <span className="od-status">{item.status}</span>
                      {sla && (
                        <span
                          className={`od-sla ${sla.overdue ? "od-sla-overdue" : ""}`}
                        >
                          <ClockIcon /> {sla.text}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ---------- Charts period ---------- */}
        <div className="od-card od-period">
          <div>
            <div className="od-period-title">{translate("Charts period")}</div>
            <div className="od-period-sub">
              {translate("Showing")}:{" "}
              <strong>{translate(activePeriod?.label || "")}</strong>
            </div>
          </div>

          <div className="od-period-buttons">
            {PERIODS.map((p) => (
              <button
                type="button"
                key={p.label}
                className={`od-period-btn ${
                  days === p.days ? "od-period-active" : ""
                }`}
                onClick={() => setDays(p.days)}
              >
                {translate(p.label)}
              </button>
            ))}
          </div>
        </div>

        {/* ---------- Complaints over time ---------- */}
        <div className="od-card od-section">
          <div className="od-section-head">
            <h5 className="od-section-title mb-0">
              {translate("Complaints Over Time")}
            </h5>
            <span className="od-muted">
              {translate(activePeriod?.label || "")}
            </span>
          </div>

          <div className="od-chart">
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={intakeData}>
                <defs>
                  <linearGradient id="odAreaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor={CHART_ACCENT}
                      stopOpacity={0.35}
                    />
                    <stop
                      offset="100%"
                      stopColor={CHART_ACCENT}
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="count"
                  name={translate("Complaints")}
                  stroke={CHART_ACCENT}
                  strokeWidth={2}
                  fill="url(#odAreaFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ---------- Complaints by ward ---------- */}
        <div className="od-card od-section">
          <h5 className="od-section-title">
            {translate("Complaints by Ward")}
          </h5>

          <div className="od-chart">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={wardBarData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar
                  dataKey="count"
                  name={translate("Complaints")}
                  fill={CHART_ACCENT}
                  radius={[3, 3, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ---------- Department load + Priority distribution ---------- */}
        <div className="row g-3">
          <div className="col-12 col-lg-6">
            <div className="od-card od-section od-full-height">
              <h5 className="od-section-title">
                {translate("Load by Department")}
              </h5>
              <div className="od-chart">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={departmentData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={2}
                    >
                      {departmentData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ChartLegend items={departmentData} />
            </div>
          </div>

          <div className="col-12 col-lg-6">
            <div className="od-card od-section od-full-height">
              <h5 className="od-section-title">
                {translate("Priority Distribution")}
              </h5>
              <div className="od-chart">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={priorityData}
                      dataKey="value"
                      nameKey="name"
                      outerRadius={90}
                    >
                      {priorityData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ChartLegend items={priorityData} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OfficerOverviewDashboardAi;
