import React, { useEffect, useState } from "react";
import { useLanguage } from "../../../Context/LanguageProvider";
import "./TableComponent.css";
import { useAuth } from "../../../Context/AuthContext";
import axios from "axios";

const TableComponent = () => {
  const { translate } = useLanguage();
  const [tableData, setTableData] = useState([]);
  const { user } = useAuth();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const ulbId = user?.ulbId ;     
  const deptId = user?.deptId ;
  const desgId = user?.designId;
  const depts=user?.depts;
  const [summaryData, setSummaryData] = useState({
  CLOSE: 0,
  WORK_ASSIGNED: 0,
  PENDING_FOR_ASSIGN: 0
});

  useEffect(() => {
  if (!ulbId) return;

  fetch(`${API_BASE_URL}/getComplaintStatusesULBID`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ulbid: ulbId }),
  })
    .then((res) => res.json())
    .then((response) => {

      const data = response.data;

      setSummaryData({
        CLOSE: data.CLOSE || 0,
        WORK_ASSIGNED: data.WORK_ASSIGNED || 0,
        PENDING_FOR_ASSIGN: data.PENDING_FOR_ASSIGN || 0
      });

    })
    .catch((error) => {
      console.error("Failed to fetch complaint counts:", error);
    });

}, [ulbId]);


 useEffect(() => {
  if (!ulbId || !deptId || !desgId) return;

  const fetchData = async () => {
    try {
        const deptConfigList =
  depts && !isNaN(Number(depts)) ? [Number(depts)] : [];
      const url = `${API_BASE_URL}/getDepartmentComplaintStatus?OrgId=${ulbId}&UserDesgid=${desgId}&UserDepid=${deptId}&CRM_Department=${deptConfigList.join(",")}`;

      // console.log("बनलेली URL 👉", url);

      const response = await axios.get(url);

      console.log("API response:", response.data);

      if (response.data.success) {
        setTableData(response.data.data);
      } else {
        console.error("API error:", response.data.message);
      }

    } catch (error) {
      console.error("Network error:", error);
    }
  };

  fetchData();
}, [ulbId, deptId, desgId]);

return (
  <div className="TableBoxWrapper">
    <div className="TableBox">
      <table>
        <thead>
          <tr>
            <th>{translate("Department Name")}</th>
            <th>{translate("Total")}</th>
            <th>{translate("Work Assigned")}</th>
            <th>{translate("Closed")}</th>
            <th>{translate("Pending")}</th>
            <th>{translate("Escalation")}</th>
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
                  <td>{row.DEPTNAME}</td>
                  <td>{(row.CLOSE1 || 0) + (row.PENDING || 0) +  (row.WORK_ASSIGNED || 0)}</td>
                  <td>{row.WORK_ASSIGNED || 0}</td>
                  <td>{row.CLOSE1}</td>
                  <td>{row.PENDING}</td>
                  <td>{row.ES}</td>
                </tr>
              ))}

              {/* Total Row */}
        <tr className="total-row">
  <td><strong>Total</strong></td>

  <td>
    {tableData.reduce(
      (sum, row) =>
        sum +
        (Number(row.CLOSE1) || 0) +
        (Number(row.PENDING) || 0) +
        (Number(row.WORK_ASSIGNED) || 0),
      0
    )}
  </td>
  <td>
    {tableData.reduce(
      (sum, row) => sum + (Number(row.WORK_ASSIGNED) || 0),
      0
    )}
  </td>

  <td>
    {tableData.reduce(
      (sum, row) => sum + (Number(row.CLOSE1) || 0),
      0
    )}
  </td>

  <td>
    {tableData.reduce(
      (sum, row) => sum + (Number(row.PENDING) || 0),
      0
    )}
  </td>

  <td>
    {tableData.reduce(
      (sum, row) => sum + (Number(row.ES) || 0),
      0
    )}
  </td>
</tr>

            </>
          )}
        </tbody>
      </table>
    </div>
  </div>
);
}
export default TableComponent;
