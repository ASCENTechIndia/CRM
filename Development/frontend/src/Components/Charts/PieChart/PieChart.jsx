import React, { useEffect, useState } from "react";
import { Pie } from "react-chartjs-2";
import { Chart, ArcElement, Tooltip, Legend } from "chart.js";


import themeColors from "../../../colour/colour";
import './PieChart.css'; // Import the CSS file for custom styles



// Register Chart.js components
Chart.register(ArcElement, Tooltip, Legend);

const PieChart = () => {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    fetch("/db.json") // Ensure `db.json` is placed inside `public/`
      .then((response) => response.json())
      .then((data) => {
        console.log("API Response:", data); // Debugging

        if (data.chartData && Array.isArray(data.chartData)) {
          const labels = data.chartData.map((item) => item.label);
          const values = data.chartData.map((item) => item.data);

          const backgroundColors = [
            themeColors.lightGray,
            themeColors.offWhite,
            themeColors.gray,
            themeColors.blue,
            ...themeColors.additionalColors
          ].slice(0, values.length); // Ensure colors match data count

          setChartData({
            labels: labels,
            datasets: [
              {
                data: values,
                backgroundColor: backgroundColors, // Dynamic colors
              },
            ],
          });
        } else {
          console.error("Invalid API response format:", data);
        }
      })
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  return (
    <div>
      <h2>Pie Chart</h2>
      {chartData ? <Pie data={chartData} /> : <p>Loading Chart...</p>}
    </div>
  );
};

export default PieChart;
