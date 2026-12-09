// import React from "react";
// import { Line } from "react-chartjs-2";
// import "chart.js/auto";
// import CardComponent from "../Last Cards/Cardcomponent";
// import { useLanguage } from "../../../../Context/LanguageProvider";

// const MonthlyLineChart = () => {
//     const { translate } = useLanguage();
//   const labels = [
//     translate("Jan"),
//     translate("Feb"),
//     translate("Mar"),
//     translate("Apr"),
//     translate("May"),
//     translate("Jun"),
//     translate("Jul"),
//     translate("Aug"),
//     translate("Sep"),
//     translate("Oct"),
//     translate("Nov"),
//     translate("Dec"),
//   ];

//   // Generate random data for the chart
//   const dataValues = labels.map(() => Math.floor(Math.random() * 100) + 5);

//   const data = {
//     labels: labels,
//     datasets: [
//       {
//         label: translate("Monthly Data"),
//         data: dataValues,
//         borderColor: "orange", // Line color
//         backgroundColor: "rgba(0, 0, 0, 0.1)", // Light fill color
//         pointBackgroundColor: "#000", // Point color
//         pointRadius: 2, // Size of data points
//         borderWidth: 1.5, // Thickness of the line
//         tension: 0.3, // Smooth curves
//       },
//     ],
//   };

//   const options = {
//     responsive: true,
//     plugins: {
//       legend: { display: false },
//     },
//     scales: {
//       y: {
//         beginAtZero: true,
//         max: 120,
//       },
//     },
//   };

//   return (
//     <CardComponent title={translate("Marriage Registration Report")} subtitle={translate("Year 2024")}>
//       <Line data={data} options={options} />
//     </CardComponent>
//   );
// };

// export default MonthlyLineChart;



import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import "chart.js/auto";
import CardComponent from "./Cardcomponent";
import { useLanguage } from "../../../Context/LanguageProvider";
import axios from "axios";
import { useAuth } from "../../../Context/AuthContext";

const MonthlyLineChart = () => {
  const { translate } = useLanguage();
  const [monthlyData, setMonthlyData] = useState([]);
  const { user } = useAuth();
    const ulbId = user?.ulbId;
     const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const labels = [
    translate("Jan"),
    translate("Feb"),
    translate("Mar"),
    translate("Apr"),
    translate("May"),
    translate("Jun"),
    translate("Jul"),
    translate("Aug"),
    translate("Sep"),
    translate("Oct"),
    translate("Nov"),
    translate("Dec"),
  ];

  const [dataValues, setDataValues] = useState(new Array(12).fill(0)); // Default 0s

  useEffect(() => {
    axios.get(`${API_BASE_URL}/getMonthlyMarriageStats?ulbid=${ulbId}`)
      .then((res) => {
        if (res.data.success && Array.isArray(res.data.data)) {
          const stats = res.data.data;
          const updatedData = new Array(12).fill(0);

          stats.forEach(item => {
            const [year, month] = item.MONTHYEAR.split("-");
            const monthIndex = {
              JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5,
              JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11
            }[month.toUpperCase()];
            if (monthIndex !== undefined) {
              updatedData[monthIndex] = item.TOTAL_REG;
            }
          });

          setDataValues(updatedData);
        }
      })
      .catch(err => {
        console.error("Error fetching monthly marriage stats:", err);
      });
  }, []);

  const data = {
    labels: labels,
    datasets: [
      {
        label: translate("Monthly Data"),
        data: dataValues,
        borderColor: "orange",
        backgroundColor: "rgba(0, 0, 0, 0.1)",
        pointBackgroundColor: "#000",
        pointRadius: 2,
        borderWidth: 1.5,
        tension: 0.3,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        suggestedMax: 30,
      },
    },
  };

  return (
    <CardComponent title={translate("Marriage Registration Report")} subtitle={translate("Year 2025")}>
      <Line data={data} options={options} />
    </CardComponent>
  );
};

export default MonthlyLineChart;
