import React from "react";
import TableComponentMMC from "./TableComponentMMC";
import "./stylesMMC.css"; // External CSS

const CardComponentMMC = ({ tableData }) => {
  return (
    <div className="cardContainer">
           
      <div className="content-container">
        <div className="table-section">
           <h5 style={{ marginBottom: "20px", }}>{("All Complaints : View Status")}</h5>
          <TableComponentMMC tableData={tableData} />
        </div>
      </div>
    </div>
  );
};

export default CardComponentMMC;
