import React from "react";
import "./card.css"; // External CSS for styling

const CardComponent = ({ title, subtitle, children }) => {
  return (
    <div className="cardContainer">
      <h3 className="card-title">{title}</h3>
      {subtitle && <p className="card-subtitle">{subtitle}</p>}
      <div className="card-content">{children}</div>
    </div>
  );
};

export default CardComponent;
