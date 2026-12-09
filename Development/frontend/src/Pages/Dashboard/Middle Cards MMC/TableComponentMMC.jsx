import React, { useEffect, useState } from "react";
import { useLanguage } from "../../../Context/LanguageProvider";
import "./TableComponentMMC.css";
import { useAuth } from "../../../Context/AuthContext";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const TableComponentMMC = ({ tableData }) => {
  const { translate } = useLanguage();
  // const [tableData, setTableData] = useState([]);
  const { user } = useAuth();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const ulbId = user?.ulbId ;     
  const userId = user?.userId;
  const deptId = user?.deptId ;
  const desgId = user?.designId;
  const depts=user?.depts;
  const [selectedType, setSelectedType] = useState("CRM"); 
  const navigate = useNavigate();

const handleRedirect = (row, status) => {
  navigate("/dashboard/FrmDashCompDetailMMC", {
    state: {
      deptid: row.DEPTID,
      deptname: row.DEPTNAME,
      status: status,
      crmType: selectedType
    }
  });
};

return (
  <>
  <div className="TableBoxWrapper">
    <div className="TableBox">
      <table>
        <thead>
          <tr>
            <th>{translate("Department")}</th>
            <th>{translate("0-7")}</th>
            <th>{translate("8-14")}</th>
            <th>{translate("15-21")}</th>
            <th>{translate("21+")}</th>
            <th>{translate("Total Pending")}</th>
          </tr>
        </thead>
        <tbody>
          {tableData.length === 0 ? (
            <tr>
              <td colSpan="5">{translate("Loading or No Data Available")}</td>
            </tr>
          ) : (
            <>
              {tableData.map((row, index) => (
          <tr key={index}>
 <td
  style={{ cursor: "pointer", color: "blue", textDecoration: "underline" }}
  onClick={() => handleRedirect(row, "Department")}
>
  {row.DEPTNAME}
</td>

 <td
  style={{ backgroundColor: "#008000", color: "white", textDecoration: "underline", cursor: "pointer" }}
  onClick={() => handleRedirect(row, "0_7")}
>
  {row.VAL_0_7 || 0}
</td>

 <td
  style={{ backgroundColor: "#FFD700", color: "#000", textDecoration: "underline", cursor: "pointer" }}
  onClick={() => handleRedirect(row, "8_14")}
>
  {row.VAL_8_14 || 0}
</td>

 <td
  style={{ backgroundColor: "#FFA500", color: "#fff", textDecoration: "underline", cursor: "pointer" }}
  onClick={() => handleRedirect(row, "15_21")}
>
  {row.VAL_15_21 || 0}
</td>

<td
  style={{ backgroundColor: "#FF0000", color: "#fff", textDecoration: "underline", cursor: "pointer" }}
  onClick={() => handleRedirect(row, "21+")}
>
  {row.VAL_21 || 0}
</td>

 <td
  style={{ color: "blue", cursor: "pointer", textDecoration: "underline" }}
  onClick={() => handleRedirect(row, "Total_Pending")}
>
  {row.PENDING || 0}
</td>
</tr>
              ))}

              {/* Total Row */}
    <tr className="total-row">
  <td style={{ backgroundColor: "#ffffff", color: "#000"  }}><strong>Total</strong></td>

  <td style={{ backgroundColor: "#008000", color: "#fff", fontWeight: "bold" }}>
    {tableData.reduce((sum, row) => sum + (Number(row.VAL_0_7) || 0), 0)}
  </td>

  <td style={{ backgroundColor: "#FFD700", color: "#000", fontWeight: "bold" }}>
    {tableData.reduce((sum, row) => sum + (Number(row.VAL_8_14) || 0), 0)}
  </td>

  <td style={{ backgroundColor: "#FFA500", color: "#fff", fontWeight: "bold" }}>
    {tableData.reduce((sum, row) => sum + (Number(row.VAL_15_21) || 0), 0)}
  </td>

  <td style={{ backgroundColor: "#FF0000", color: "#fff", fontWeight: "bold" }}>
    {tableData.reduce((sum, row) => sum + (Number(row.VAL_21) || 0), 0)}
  </td>

  <td style={{ fontWeight: "bold",  backgroundColor: "#ffffff", color: "#000" }}>
    {tableData.reduce((sum, row) => sum + (Number(row.PENDING) || 0), 0)}
  </td>
</tr>

            </>
          )}
        </tbody>
      </table>
    </div>
  </div>
  </>
);
}
export default TableComponentMMC;
