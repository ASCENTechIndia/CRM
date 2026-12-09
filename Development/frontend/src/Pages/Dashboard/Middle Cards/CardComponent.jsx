import React from "react";
import TableComponent from "./TableComponent";
import "./styles.css"; // External CSS

const CardComponent = () => {
  return (
    <div className="cardContainer">
           
      <div className="content-container">
        <div className="table-section">
           <h5 style={{ marginBottom: "20px", }}>{("All Complaints : View Status")}</h5>
          <TableComponent />
        </div>
      </div>
    </div>
  );
};

export default CardComponent;
