import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import Header from "../../../HOC/Header/Header";
import Navbar from "../../../HOC/Navbar/Navbar";
import { useLanguage } from "../../../Context/LanguageProvider";
import { useAuth } from "../../../Context/AuthContext";
import Table from "../../../Components/Table/Table";
import SaveButton from "../../../Components/Buttons_save/Savebutton";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { useLoader } from "../../../Context/LoaderContext";

const FrmDashCompDetailMMC = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const { translate } = useLanguage();
  const { user } = useAuth();
    const { setLoading } = useLoader();
  const location = useLocation();
  const navigate = useNavigate();

  const { deptid, deptname, status, crmType } = location.state || {};
  const ulbId = user?.ulbId;

  const [data, setData] = useState([]);

  // 🔹 Fetch data
  const fetchDetails = async () => {
     setLoading(true);
    try {
      const res = await axios.post(
        `${API_BASE_URL}/getComplaintsbylink`,
        {
          ulbid: ulbId,
          deptid: deptid,
          crmType: crmType,
          status: status || ""
        }
      );

      setData(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
         setLoading(false);

    }
  };

  useEffect(() => {
    if (ulbId && deptid) {
      fetchDetails();
    }
  }, [ulbId, deptid]);

  const headers = [
  "Complaint No",
  "Department",
  "Type",
  "Customer Name",
  "Mobile",
  "Complaint",
  "Date",
  "Status",
  "Source"
];

const keyMapping = {
  "Complaint No": "CMPLNO",
  "Department": "DEPTNAME",
  "Type": "COMPLNTTYP_TYPE",
  "Customer Name": "CUSTNAME",
  "Mobile": "CUSTCNTNO",
  "Complaint": "COMPLAINT",
  "Date": "CMPLREGDATE",
  "Status": "CURRENTSTATUS",
  "Source": "COMPSOURCE"
};

const formattedData = data.map((item) => ({
  ...item,
  CMPLREGDATE: item.CMPLREGDATE
    ? new Date(item.CMPLREGDATE).toLocaleString()
    : "-"
}));

const handleExport = () => {
  if (!data || data.length === 0) return;

  const excelData = data.map((row) => ({
    "तक्रार क्र.": row.CMPLNO,
    "विभाग": row.DEPTNAME,
    "तक्रारीचा प्रकार": row.COMPLNTTYP_TYPE,
    "नागरिकाचे नाव": row.CUSTNAME,
    "मोबाईल क्र.": row.CUSTCNTNO,
    "तक्रार": row.COMPLAINT,
    "तक्रार दिनांक": row.CMPLREGDATE
      ? new Date(row.CMPLREGDATE).toLocaleString("en-IN")
      : "",
    "स्थिती": row.CURRENTSTATUS,
    "स्त्रोत": row.COMPSOURCE || "-"
  }));

  const worksheet = XLSX.utils.json_to_sheet(excelData);

  const wscols = Object.keys(excelData[0]).map(() => ({ wch: 25 }));
  worksheet["!cols"] = wscols;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "तक्रारी");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array"
  });

  const blob = new Blob([excelBuffer], {
    type:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  });

  saveAs(blob, "complaint_details.xlsx");
};

  return (
    <div className="main">
      <Header />
      <Navbar />

      <div className="form-container">
        {/* 🔹 Header */}
        <h4 style={{ textAlign: "center", marginBottom: "10px" }}>
          Department : {deptname}
        </h4>
    <hr/>
        {/* 🔹 Buttons */}
     <div className="d-flex" style={{ marginBottom: "15px", marginTop: "15px" }}>
            <SaveButton
                onClick={() => navigate(-1)}
                style={{ marginRight: "10px" }}
                text={translate("Back")}
            />

            <SaveButton
                text={translate("Export To Excel")}
                style={{ width: "200px" }}   // 👈 width वाढव
                onClick={handleExport}
            />
            </div>

      <Table
  headers={headers}
  data={formattedData}
  keyMapping={keyMapping}
/>
      </div>
    </div>
  );
};

export default FrmDashCompDetailMMC;