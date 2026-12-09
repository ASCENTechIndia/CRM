import React from "react";
import { Doughnut } from "react-chartjs-2";
import CardComponent from "./Cardcomponent";
import { useLanguage } from "../../../Context/LanguageProvider";

const SchemeOverviewCard = () => {
      const { translate } = useLanguage();
  
  // Monthly Data: Number of marriages per month
  const monthlyData = [50, 60, 45, 80, 95, 40, 70, 85, 55, 90, 75, 65];

  // Categorizing data into quarters for better visualization
  const quarterlyData = [
    monthlyData.slice(0, 3).reduce((sum, num) => sum + num, 0), // Q1
    monthlyData.slice(3, 6).reduce((sum, num) => sum + num, 0), // Q2
    monthlyData.slice(6, 9).reduce((sum, num) => sum + num, 0), // Q3
    monthlyData.slice(9, 12).reduce((sum, num) => sum + num, 0), // Q4
  ];

  const data = {
    labels: [translate("(Jan - Mar)"), translate("(Apr - Jun)"), translate("(Jul - Sep)"), translate("(Oct - Dec)")],
    datasets: [
      {
        data: quarterlyData,
        backgroundColor: ["#4caf50", "#ff9800", "#2196f3", "#9c27b0"],
      },
    ],
  };

  return (
    <CardComponent title={translate("Handicap Marriage Overview")}>
      <Doughnut data={data} />
    </CardComponent>
  );
};

export default SchemeOverviewCard;
