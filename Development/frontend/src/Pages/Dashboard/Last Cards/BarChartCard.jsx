import React from "react";
import { Bar } from "react-chartjs-2";
import CardComponent from "./Cardcomponent";
import { useLanguage } from "../../../Context/LanguageProvider";

const BarChartCard = () => {
      const { translate } = useLanguage();
  const data = {
    labels: [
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
    ],
    datasets: [
      {
        label: translate("Rejected Applications"),
        data: [120, 150, 180, 200, 220, 250],
        backgroundColor: [
          "#2196f3",
          "#673ab7",
          "#4caf50",
          "#ff9800",
          "#e91e63",
          "#9c27b0",
          "#00bcd4",
          "#ffeb3b",
          "#3f51b5",
          "#8bc34a",
          "#f44336",
          "#ff5722",
        ],
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: translate("No. of Applications"),
        },
      },
      x: {
        title: {
          display: true,
          text: translate("Months"),
        },
      },
    },
  };

  return (
    <CardComponent
      title={translate("Reject Application Report")}
      subtitle={translate("January - December")}
    >
      <div style={{ height: "300px", width: "100%" }}>
        <Bar data={data} options={options} />
      </div>
    </CardComponent>
  );
};

export default BarChartCard;
