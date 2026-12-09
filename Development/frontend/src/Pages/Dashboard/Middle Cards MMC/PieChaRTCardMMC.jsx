import React, { useEffect, useRef, useState } from "react";
import { Pie } from "react-chartjs-2";
import CardComponent from "./CardcompMMCpie";
import { useLanguage } from "../../../Context/LanguageProvider";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { useAuth } from "../../../Context/AuthContext";
import ChartDataLabels from 'chartjs-plugin-datalabels';
import axios from "axios";

ChartJS.register(ArcElement, Tooltip, Legend, ChartDataLabels);

const PieChartCardMMC = ({ tableData }) => {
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

const total0_7 = (tableData || []).reduce((sum, row) => sum + (Number(row.VAL_0_7) || 0), 0);
const total8_14 = (tableData || []).reduce((sum, row) => sum + (Number(row.VAL_8_14) || 0), 0);
const total15_21 = (tableData || []).reduce((sum, row) => sum + (Number(row.VAL_15_21) || 0), 0);
const total21 = (tableData || []).reduce((sum, row) => sum + (Number(row.VAL_21) || 0), 0);
const pieData = {
  labels: ["0-7", "8-14", "15-21", "21+"],
  datasets: [
    {
      data: [total0_7, total8_14, total15_21, total21],
      backgroundColor: [
        "#008000", // green
        "#FFD700", // yellow
        "#FFA500", // orange
        "#FF0000", // red
      ],
    },
  ],
};

useEffect(() => {
  if (tableData && tableData.length > 0) {
    setLoading(false);
  }
}, [tableData]);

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
      ) : (total0_7 + total8_14 + total15_21 + total21 === 0) ? (
  <p>No data available</p>
) : (
  <div style={{ width: "100%", maxWidth: "600px", margin: "0 auto" }}>
    <Pie
      ref={chartRef}
      data={pieData}
   options={{
  maintainAspectRatio: false,
  responsive: true,
  plugins: {
    datalabels: {
      color: "#000000", // 👈 labels white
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

export default PieChartCardMMC;
