import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { setOptions, importLibrary } from "@googlemaps/js-api-loader";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import { useLanguage } from "../../../../Context/LanguageProvider";
import { useLoader } from "../../../../Context/LoaderContext";
import { getCorporatorOverviewData } from "../../../../../aiComplaintApi";
import "./FrmCorporatorOverviewAi.css";

// Change this to your real route path
const DETAILS_ROUTE = "/corporator/complaint-details";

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
// ---------------------------------

const getResponseData = (response) =>
  response?.data?.data || response?.data || {};

// Colors by overdue count: 5+ red, 1-4 orange, 0 green
const getOverdueColor = (overdue) => {
  if (overdue >= 5) return "#d9363e";
  if (overdue >= 1) return "#e8890c";
  return "#2e9d4f";
};

const hasCoords = (spot) => spot.latitude != null && spot.longitude != null;

// Builds "↑ 1 compared with a month ago" / "Unchanged from a month ago"
const getTrend = (difference, comparedWith, unchangedFrom, goodWhenUp) => {
  if (difference === 0) {
    return { text: `Unchanged from ${unchangedFrom}`, tone: "neutral" };
  }

  const up = difference > 0;
  const good = goodWhenUp ? up : !up;

  return {
    text: `${up ? "↑" : "↓"} ${Math.abs(difference)} compared with ${comparedWith}`,
    tone: good ? "good" : "bad",
  };
};

const FrmCorporatorOverviewAi = () => {
  const { translate } = useLanguage();
  const { setLoading } = useLoader();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  // Map
  const mapElementRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const infoWindowRef = useRef(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState("");

  // ---------- Load the whole page data with one API call ----------
  useEffect(() => {
    const fetchOverview = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getCorporatorOverviewData();
        setData(getResponseData(response));
      } catch (err) {
        console.error("Failed to load ward overview:", err);
        setError(
          err?.response?.data?.message ||
            "Unable to load ward overview. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOverview();
  }, []);

  // ---------- Create the map once ----------
  useEffect(() => {
    let cancelled = false;

    loadGoogleMaps()
      .then(({ Map }) => {
        if (cancelled || !mapElementRef.current) return;

        mapRef.current = new Map(mapElementRef.current, {
          center: DEFAULT_MAP_CENTER,
          zoom: 13,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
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
      markersRef.current.forEach((marker) => marker.setMap(null));
      markersRef.current = [];
      mapRef.current = null;
    };
  }, []);

  const hotspots = data?.hotspots || [];

  // ---------- Draw the hotspot bubbles ----------
  useEffect(() => {
    if (!mapReady || !mapRef.current) return;

    const google = window.google;
    const map = mapRef.current;

    markersRef.current.forEach((marker) => marker.setMap(null));
    markersRef.current = [];

    const bounds = new google.maps.LatLngBounds();
    let hasPoints = false;

    hotspots.filter(hasCoords).forEach((spot) => {
      const position = { lat: spot.latitude, lng: spot.longitude };
      const color = getOverdueColor(spot.overdue);

      // Bubble size grows with the number of open complaints
      const scale = 11 + Math.min(spot.open, 10) * 2;

      const marker = new google.maps.Marker({
        map,
        position,
        title: spot.area,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale,
          fillColor: color,
          fillOpacity: 0.9,
          strokeColor: "#ffffff",
          strokeWeight: 2,
        },
        label: {
          text: String(spot.open),
          color: "#ffffff",
          fontSize: "12px",
          fontWeight: "700",
        },
      });

      marker.addListener("click", () => {
        infoWindowRef.current.setContent(
          `<strong>${spot.area}</strong><br/>${spot.open} open · ${spot.overdue} overdue · ${spot.critical} critical`,
        );
        infoWindowRef.current.open(map, marker);
      });

      markersRef.current.push(marker);
      bounds.extend(position);
      hasPoints = true;
    });

    if (hasPoints) {
      map.fitBounds(bounds, 40);
      // Don't zoom in too far when the points are close together
      google.maps.event.addListenerOnce(map, "idle", () => {
        if (map.getZoom() > 15) map.setZoom(15);
      });
    }
  }, [mapReady, data]);

  // ---------- Values prepared for the page ----------
  const summary = data?.summary || {};
  const departments = data?.departments || [];
  const followUp = data?.follow_up || [];

  const openTrend = getTrend(
    (summary.open ?? 0) - (summary.open_30_days_ago ?? 0),
    "a month ago",
    "a month ago",
    false,
  );
  const newTrend = getTrend(
    (summary.new_last_7_days ?? 0) - (summary.new_previous_7_days ?? 0),
    "the previous week",
    "the previous week",
    false,
  );
  const resolvedTrend = getTrend(
    (summary.resolved_last_30_days ?? 0) -
      (summary.resolved_previous_30_days ?? 0),
    "the previous 30 days",
    "the previous 30 days",
    true,
  );

  const overduePercent =
    data?.comparison?.ward?.pct_overdue != null
      ? Math.round(data.comparison.ward.pct_overdue)
      : summary.open
        ? Math.round(((summary.overdue ?? 0) / summary.open) * 100)
        : 0;

  // Department with the most overdue complaints
  const topDepartment = [...departments].sort(
    (a, b) => b.overdue - a.overdue || b.open - a.open,
  )[0];

  // Localities ranked by overdue complaints, then open complaints
  const rankedHotspots = [...hotspots].sort(
    (a, b) => b.overdue - a.overdue || b.open - a.open,
  );
  const shownOnMap = hotspots.filter(hasCoords).length;

  const handleDepartmentCardClick = () => {
    navigate("/corporator/insight");
  };

  const handleViewAll = () => {
    navigate("/corporator/complaint");
  };

  const openFollowUp = (item) => {
    navigate(DETAILS_ROUTE, {
      state: {
        complaint: {
          complaint_id: item.complaint_id,
          department: item.department,
          status: item.status,
          priority: item.priority,
          parent_category: item.issue,
          address: item.area,
        },
      },
    });
  };

  return (
    <div className="main">
      <Header />
      <Navbar />
      <div className="form-container">
        {/* ---------- Title ---------- */}
        <div className="co-head">
  <div className="co-head-row">
    <div>
      <h3 className="co-title">
        {data?.ward_name || translate("Ward")} {translate("Overview")}
      </h3>
      <p className="co-subtitle">
        {translate(
          "Current status of complaints in your ward, including overdue matters that require follow-up."
        )}
      </p>
    </div>

    <button
      type="button"
      className="co-view-complaints-btn"
      onClick={() => navigate("/corporator/complaint")}
    >
      <i className="bi bi-eye me-2"></i>
      {translate("View Complaints")}
    </button>
  </div>
</div>

        {error && <div className="co-alert-error">{error}</div>}

        {/* ---------- Stat cards (top row) ---------- */}
        <div className="row g-3 co-row">
          <div className="col-12 col-sm-6 col-lg-3">
            <div className="co-card co-stat">
              <div className="co-stat-label">{translate("Open")}</div>
              <div className="co-stat-value">{summary.open ?? "-"}</div>
              <div className={`co-stat-note co-tone-${openTrend.tone}`}>
                {translate(openTrend.text)}
              </div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-lg-3">
            <div className="co-card co-stat">
              <div className="co-stat-label">{translate("Overdue")}</div>
              <div className="co-stat-value">{summary.overdue ?? "-"}</div>
              <div className="co-stat-note">
                {overduePercent}%{" "}
                {translate("of open complaints are past deadline")}
              </div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-lg-3">
            <div className="co-card co-stat">
              <div className="co-stat-label">{translate("Critical")}</div>
              <div className="co-stat-value">
                {summary.critical_open ?? "-"}
              </div>
              <div className="co-stat-note">
                {translate("Open complaints marked critical priority")}
              </div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-lg-3">
            <div className="co-card co-stat">
              <div className="co-stat-label">
                {translate("New (last 7 days)")}
              </div>
              <div className="co-stat-value">
                {summary.new_last_7_days ?? "-"}
              </div>
              <div className="co-stat-note">
                {summary.new_today ?? 0} {translate("today")}
              </div>
              <div className={`co-stat-note co-tone-${newTrend.tone}`}>
                {translate(newTrend.text)}
              </div>
            </div>
          </div>
        </div>

        {/* ---------- Second row: department attention + resolved ---------- */}
        <div className="row g-3 co-row">
          <div className="col-12 col-lg-8">
            <div
              className="co-card co-stat co-clickable"
              onClick={handleDepartmentCardClick}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleDepartmentCardClick();
              }}
            >
              <div className="co-stat-label">
                {translate("Department requiring attention")}
              </div>

              <p className="co-attention-text">
                {topDepartment && topDepartment.overdue > 0 ? (
                  <>
                    {translate("The")}{" "}
                    <strong>{topDepartment.department}</strong>{" "}
                    {translate("has")}{" "}
                    <strong className="co-red">
                      {topDepartment.overdue} {translate("overdue")}
                    </strong>{" "}
                    {translate("complaints out of")} {topDepartment.open}{" "}
                    {translate("open in your ward.")}
                  </>
                ) : (
                  translate("No department has overdue complaints right now.")
                )}
              </p>

              <span className="co-link">
                {translate("View department performance")} →
              </span>
            </div>
          </div>

          <div className="col-12 col-lg-4">
            <div className="co-card co-stat">
              <div className="co-stat-label">
                {translate("Resolved (last 30 days)")}
              </div>
              <div className="co-stat-value">
                {summary.resolved_last_30_days ?? "-"}
              </div>
              <div className={`co-stat-note co-tone-${resolvedTrend.tone}`}>
                {translate(resolvedTrend.text)}
              </div>
            </div>
          </div>
        </div>

        {/* ---------- Complaint hotspots ---------- */}
        <div className="co-card co-section">
          <h5 className="co-section-title">
            {translate("Complaint Hotspots")}
          </h5>
          <p className="co-section-sub">
            {translate(
              "Open complaints by locality, ranked by overdue complaints",
            )}
          </p>

          {mapError && <div className="co-alert-error">{mapError}</div>}
          <div ref={mapElementRef} className="co-map" />

          <div className="co-map-legend">
            <span>
              <i className="co-dot" style={{ background: "#d9363e" }} />
              {translate("5 or more overdue")}
            </span>
            <span>
              <i className="co-dot" style={{ background: "#e8890c" }} />
              {translate("1–4 overdue")}
            </span>
            <span>
              <i className="co-dot" style={{ background: "#2e9d4f" }} />
              {translate("Nothing overdue")}
            </span>
            <span className="co-muted">
              {translate("Bubble size and number = open complaints")}
            </span>
          </div>

          <hr className="co-divider" />

          <div className="co-section-head">
            <h6 className="co-sub-title">
              {translate("All localities in your ward")}
            </h6>
            <span className="co-muted">
              {shownOnMap} {translate("of")} {hotspots.length}{" "}
              {translate("shown on the map")}
            </span>
          </div>

          <div className="co-locality-grid">
            {rankedHotspots.map((spot) => (
              <div className="co-locality" key={spot.area}>
                <i
                  className="co-dot co-locality-dot"
                  style={{ background: getOverdueColor(spot.overdue) }}
                />
                <div className="co-locality-body">
                  <div className="co-locality-top">
                    <span className="co-locality-name">{spot.area}</span>
                    {!hasCoords(spot) && (
                      <span className="co-muted">
                        {translate("Not on map")}
                      </span>
                    )}
                  </div>
                  <div className="co-locality-meta">
                    {spot.open} {translate("open")} ·{" "}
                    <span className={spot.overdue > 0 ? "co-red" : ""}>
                      {spot.overdue} {translate("overdue")}
                    </span>{" "}
                    · {spot.critical} {translate("critical")}
                  </div>
                  {spot.most_overdue_department && (
                    <div className="co-locality-meta">
                      {translate("Most overdue")}:{" "}
                      {spot.most_overdue_department}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ---------- Requiring follow-up ---------- */}
        <div className="co-card co-section co-followup">
          <div className="co-section-head">
            <div>
              <h5 className="co-section-title">
                {translate("Requiring Follow-up")}
              </h5>
              <p className="co-section-sub mb-0">
                {data?.follow_up_total ?? followUp.length}{" "}
                {translate(
                  "overdue or critical complaints, listed in order of urgency",
                )}
              </p>
            </div>
            <button
              type="button"
              className="co-link-btn"
              onClick={handleViewAll}
            >
              {translate("View all")} →
            </button>
          </div>

          {followUp.length === 0 ? (
            <p className="co-empty">{translate("No data Found.")}</p>
          ) : (
            followUp.map((item) => (
              <div
                className="co-followup-item"
                key={item.complaint_id}
                onClick={() => openFollowUp(item)}
              >
                <div>
                  <div className="co-followup-title">
                    <strong>{item.issue}</strong>
                    <span className="co-muted-text"> · {item.area}</span>
                  </div>
                  <div className="co-followup-meta">
                    {item.department} ·{" "}
                    <span className="co-mono">{item.complaint_id}</span>
                  </div>
                  <div className="co-reasons">
                    {(item.reasons || []).map((reason) => (
                      <span className="co-reason" key={reason}>
                        {reason}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="co-days">
                  <div className="co-days-value">{item.days_open}</div>
                  <div className="co-days-label">{translate("days open")}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default FrmCorporatorOverviewAi;
