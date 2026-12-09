import React from "react";
import "./DashBoard_Card.css";

const Card = ({ icon, title, value, color, isHighlighted, cardType }) => {
  return (
    <div
      className={`card-container ${
        isHighlighted ? "highlighted" : ""
      } ${cardType}`}
    >
      <div className="card-icon" style={{ color: color }}>{icon}</div>
      <div className="card-value">{value}</div>
      <div className={`card-title ${isHighlighted ? "highlighted" : ""}`}>
        {title}
      </div>
    </div>
  );
};

export default Card;
