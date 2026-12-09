import React from "react";
import "./aicrm.css";

const Card = ({ title, children, action, className = "" }) => {
  return (
    <div className={`custom-card ${className}`}>
      
      {/* Header */}
      {(title || action) && (
        <div className="card-header">
          <h5 className="card-title">{title}</h5>
          {action && <div className="card-action">{action}</div>}
        </div>
      )}

      {/* Body */}
      <div className="card-body">
        {children}
      </div>

    </div>
  );
};

export default Card;