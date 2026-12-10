import React, { useEffect, useState } from "react";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import { useLanguage } from "../../../../Context/LanguageProvider";
import { useLoader } from "../../../../Context/LoaderContext";
import { getCorporatorOverviewData } from "../../../../../aiComplaintApi";
import "./FrmCorporatorInsightAi.css";

const getResponseData = (response) =>
  response?.data?.data || response?.data || {};

const DASH = "—";

// null / undefined -> "—"
const orDash = (value) => (value == null ? DASH : value);

const formatPercent = (value) => (value == null ? DASH : `${value}%`);

const formatDays = (value) => (value == null ? DASH : `${value}`);

// Trend for a category: new complaints in last 30 days vs the previous 30 days
const getCategoryTrend = (item) => {
  const difference = (item.last_30_days ?? 0) - (item.previous_30_days ?? 0);

  if (difference === 0) return { text: DASH, tone: "neutral" };

  return {
    text: `${difference > 0 ? "↑" : "↓"} ${Math.abs(difference)}`,
    tone: difference > 0 ? "up" : "down",
  };
};

const FrmCorporatorInsightAi = () => {
  const { translate } = useLanguage();
  const { setLoading } = useLoader();

  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  // One API call gives the data for the whole page
  useEffect(() => {
    const fetchInsights = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getCorporatorOverviewData();
        setData(getResponseData(response));
      } catch (err) {
        console.error("Failed to load ward insights:", err);
        setError(
          err?.response?.data?.message ||
            "Unable to load ward insights. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInsights();
  }, []);

  // ---------- Data prepared for the page ----------
  const wardStats = data?.comparison?.ward || {};
  const cityStats = data?.comparison?.city || {};

  // Department performance, most overdue first
  const departments = [...(data?.departments || [])].sort(
    (a, b) => b.overdue - a.overdue || b.open - a.open,
  );

  // Most reported issues, most open first
  const categories = [...(data?.categories || [])].sort(
    (a, b) => b.open - a.open,
  );

  // Localities, busiest first
  const areas = [...(data?.areas || [])].sort((a, b) => b.total - a.total);
  const maxAreaTotal = Math.max(1, ...areas.map((a) => a.total));

  // The three comparison boxes
  const comparisonCards = [
    {
      label: "Average resolution time",
      value: formatDays(wardStats.avg_days_to_resolve),
      unit: wardStats.avg_days_to_resolve != null ? "days" : "",
      city:
        cityStats.avg_days_to_resolve != null
          ? `${cityStats.avg_days_to_resolve} days`
          : null,
      danger: false,
    },
    {
      label: "Open complaints past deadline",
      value: formatPercent(wardStats.pct_overdue),
      unit: "",
      city: cityStats.pct_overdue != null ? `${cityStats.pct_overdue}%` : null,
      danger: wardStats.pct_overdue != null && wardStats.pct_overdue > 0,
    },
    {
      label: "Resolved within deadline",
      value: formatPercent(wardStats.pct_resolved_on_time),
      unit: "",
      city:
        cityStats.pct_resolved_on_time != null
          ? `${cityStats.pct_resolved_on_time}%`
          : null,
      danger: false,
    },
  ];

  return (
    <div className="main">
      <Header />
      <Navbar />
      <div className="form-container">
        {/* ---------- Title ---------- */}
        <div className="ci-head">
          <h3 className="ci-title">{translate("Ward Insights")}</h3>
          <p className="ci-subtitle">
            {translate(
              "Department performance, recurring issues and the distribution of complaints across your ward.",
            )}
          </p>
        </div>

        {error && <div className="ci-alert-error">{error}</div>}

        {/* ---------- Comparison with city average ---------- */}
        <div className="ci-card ci-section">
          <h5 className="ci-section-title">
            {translate("Comparison with City Average")}
          </h5>
          <p className="ci-section-sub">
            {translate("Resolution figures cover the last 90 days")}
          </p>

          <div className="row g-3">
            {comparisonCards.map((card) => (
              <div className="col-12 col-md-4" key={card.label}>
                <div className="ci-compare">
                  <div className="ci-compare-label">
                    {translate(card.label)}
                  </div>
                  <div
                    className={`ci-compare-value ${
                      card.danger ? "ci-red" : ""
                    }`}
                  >
                    {card.value}
                    {card.unit && (
                      <span className="ci-compare-unit">
                        {" "}
                        {translate(card.unit)}
                      </span>
                    )}
                  </div>
                  <div className="ci-compare-city">
                    {translate("City average")}:{" "}
                    {card.city ?? translate("not yet available")}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ---------- Department performance ---------- */}
        <div className="ci-card ci-section">
          <h5 className="ci-section-title">
            {translate("Department Performance")}
          </h5>
          <p className="ci-section-sub">
            {translate("Sorted by number of overdue complaints")}
          </p>

          {departments.length === 0 ? (
            <p className="ci-empty">{translate("No data Found.")}</p>
          ) : (
            <div className="ci-table-wrap">
              <table className="ci-table">
                <thead>
                  <tr>
                    <th>{translate("Department")}</th>
                    <th className="ci-right">{translate("Open")}</th>
                    <th className="ci-right">{translate("Overdue")}</th>
                    <th className="ci-right">
                      {translate("Resolved (30 days)")}
                    </th>
                    <th className="ci-right">
                      {translate("Avg. resolution (days)")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {departments.map((dept) => (
                    <tr key={dept.department}>
                      <td className="ci-dept-name">{dept.department}</td>
                      <td className="ci-right ci-open">{dept.open}</td>
                      <td className="ci-right ci-overdue">{dept.overdue}</td>
                      <td className="ci-right">
                        {orDash(dept.resolved_last_30_days)}
                      </td>
                      <td className="ci-right ci-muted">
                        {formatDays(dept.avg_days_to_resolve)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ---------- Most reported issues + Complaints by locality ---------- */}
        <div className="row g-3">
          <div className="col-12 col-lg-6">
            <div className="ci-card ci-section ci-full-height">
              <h5 className="ci-section-title">
                {translate("Most Reported Issues")}
              </h5>
              <p className="ci-section-sub">
                {translate(
                  "Open complaints by category. Trend compares new complaints in the last 30 days with the previous 30 days.",
                )}
              </p>

              {categories.length === 0 ? (
                <p className="ci-empty">{translate("No data Found.")}</p>
              ) : (
                categories.map((item) => {
                  const trend = getCategoryTrend(item);

                  return (
                    <div className="ci-issue" key={item.category}>
                      <span className="ci-issue-name">{item.category}</span>
                      <span className="ci-issue-right">
                        <span className="ci-issue-open">
                          {item.open} {translate("open")}
                        </span>
                        <span className={`ci-trend ci-trend-${trend.tone}`}>
                          {trend.text}
                        </span>
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="col-12 col-lg-6">
            <div className="ci-card ci-section ci-full-height">
              <h5 className="ci-section-title">
                {translate("Complaints by Locality")}
              </h5>
              <p className="ci-section-sub">
                {translate("Based on the address and complaint description")}
              </p>

              {areas.length === 0 ? (
                <p className="ci-empty">{translate("No data Found.")}</p>
              ) : (
                areas.map((item) => (
                  <div className="ci-area" key={item.area}>
                    <div className="ci-area-top">
                      <span className="ci-area-name">{item.area}</span>
                      <span className="ci-area-count">
                        <strong>{item.open}</strong> {translate("open of")}{" "}
                        {item.total} {translate("total")}
                      </span>
                    </div>

                    <div className="ci-bar">
                      <div
                        className="ci-bar-total"
                        style={{
                          width: `${(item.total / maxAreaTotal) * 100}%`,
                        }}
                      />
                      <div
                        className="ci-bar-open"
                        style={{
                          width: `${(item.open / maxAreaTotal) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))
              )}

              {data?.unmatched_area_count > 0 && (
                <p className="ci-note">
                  {data.unmatched_area_count}{" "}
                  {translate("complaints could not be matched to a locality")}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FrmCorporatorInsightAi;
