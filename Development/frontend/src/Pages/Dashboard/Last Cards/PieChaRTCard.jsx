import React, { useEffect, useRef, useState } from "react";
import { Pie } from "react-chartjs-2";
import CardComponent from "./Cardcomponent";
import { useLanguage } from "../../../Context/LanguageProvider";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { useAuth } from "../../../Context/AuthContext";
import ChartDataLabels from 'chartjs-plugin-datalabels';
import axios from "axios";

ChartJS.register(ArcElement, Tooltip, Legend, ChartDataLabels);

const PieChartCard = () => {
  const { translate } = useLanguage();
  const { user } = useAuth();
  const [labels, setLabels] = useState([]);
  const [dataPoints, setDataPoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const chartContainerRef = useRef(null);
  const chartRef = useRef(null);
 const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const ulbId = user?.ulbId;
  const deptId = user?.deptId;
  const desgId = user?.designId;
  const depts=user?.depts;
  const [summaryData, setSummaryData] = useState({
  CLOSE: 0,
  PENDING_FOR_ASSIGN: 0
});

const [escalationData, setEscalationData] = useState([]);

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        const response = await axios.get(
          `${API_BASE_URL}/getDepartmentComplaintStatus`,
          {
            params: {
              OrgId: ulbId,
              UserDesgid: desgId,
              UserDepid: deptId,
              CRM_Department: depts
            },
          }
        );

        const departments = response.data?.data;

        if (departments && departments.length > 0) {
          let totalPending = 0;
          let totalClosed = 0;
          let totalEscalation = 0;
          let work_assigned = 0;

          departments.forEach((dept) => {
            totalPending += dept.PENDING || 0;
            totalClosed += dept.CLOSE1 || 0;
            totalEscalation += dept.ES || 0;
            work_assigned += dept.WORK_ASSIGNED || 0;
          });

          setLabels([
            translate("Pending"),
            translate("Closed"),
            translate("Escalation"),
            translate("Work Assigned")
          ]);
          setDataPoints([totalPending, totalClosed, totalEscalation, work_assigned]);
        }
      } catch (err) {
        console.error("Error fetching pie chart data:", err);
      } finally {
        setLoading(false);
      }
    };

    if (ulbId && deptId && desgId) {
      fetchChartData();
    }
  }, [ulbId, deptId, desgId, translate]);

  
  useEffect(() => {
  if (!ulbId) return;

  fetch(`${API_BASE_URL}/getComplaintStatusesULBID`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ulbid: ulbId }),
  })
    .then((res) => res.json())
    .then((response) => {

      const data = response.data;

      setSummaryData({
        CLOSE: data.CLOSE || 0,
        WORK_ASSIGNED: data.WORK_ASSIGNED || 0,
        PENDING_FOR_ASSIGN: data.PENDING_FOR_ASSIGN || 0
      });

    })
    .catch((error) => {
      console.error("Failed to fetch complaint counts:", error);
    });

}, [ulbId]);


 useEffect(() => {
  if (!ulbId || !deptId || !desgId) return;

  const fetchData = async () => {
    try {

      const url = `${API_BASE_URL}/getDepartmentComplaintStatus?OrgId=${ulbId}&UserDesgid=${desgId}&UserDepid=${deptId}&CRM_Department=${depts}`;

      // console.log("बनलेली URL 👉", url);

      const response = await axios.get(url);

      console.log("API response:", response.data);

      if (response.data.success) {
        setEscalationData(response.data.data);
      } else {
        console.error("API error:", response.data.message);
      }

    } catch (error) {
      console.error("Network error:", error);
    }
  };

  fetchData();
}, [ulbId, deptId, desgId]);

// const totalES = escalationData.reduce(
//   (sum, row) => sum + (Number(row.ES) || 0),
//   0
// );

const chartData = {
  labels: [
    translate("Closed"),
    translate("Pending"),
    translate("Escalation"),
    translate("Work Assigned")
  ],

  datasets: [
    {
      data: [
        dataPoints[1] || 0,
        dataPoints[0] || 0,
        dataPoints[2] || 0,
        dataPoints[3] || 0
      ],
        

      // 👉 तुझेच जुने रंग तसेच ठेवले
      backgroundColor: ["#FF6384", "#36A2EB", "#FFCE56", "#00FF00"],
    },
  ],
};

  return (
    <CardComponent>
      <div
        ref={chartContainerRef}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
          <div style={{
    paddingBottom: "1rem", paddingTop: "1rem", 
  }}>
   
    <h5 style={{ margin: 0, }}>{translate("All Complaints : View Status")}</h5>
  </div>
        {loading ? (
          <p>{translate("Loading...")}</p>
        ) : (
          <div style={{ width: "100%", maxWidth: "600px", margin: "0 auto" }}>
            <Pie
              ref={chartRef}
              data={chartData}
              options={{
                maintainAspectRatio: false,
                responsive: true,
                plugins: {
                  datalabels: {
                    color: "#000",
                    formatter: (value) => value,
                    font: {
                      weight: "bold",
                      size: 14,
                    },
                  },
                  legend: {
                    position: "bottom",
                  },
                },
              }}
              height={300}
            />
          </div>
        )}
      </div>
    </CardComponent>
  );
};

export default PieChartCard;
