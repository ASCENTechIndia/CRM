import React, { useState,useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Label from "../../../../Components/Label/Label";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import { useLanguage } from "../../../../Context/LanguageProvider";
import InputField from "../../../../Components/InputField/InputField";
import { Formik, Form, Field, ErrorMessage } from "formik";
import CalendarIcon from "../../../../Components/Calendar/CalendarIcon";
import { ValidationSchemas } from "../../../../HOC/Validation/Validation";
import Table from "../../../../Components/Table/Table";
import { useAuth } from "../../../../Context/AuthContext";
import axios from "axios";
import apiService from "../../../../../apiService";
import moment from "moment";
import * as XLSX from 'xlsx';
import { pdf } from "@react-pdf/renderer";
import { saveAs } from "file-saver";
import GrievanceAgingReportPDF from "../../../../Components/PDFButton/GrievanceAgingReportPDF";

const RptCompAgingReport = () => {
   const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const {user}=useAuth();
    const ulbid=user?.ulbId;
    const deptId = user?.deptId;
    const [selectedDeptId, setSelectedDeptId] = useState(null);
const [selectedDeptName, setSelectedDeptName] = useState("");
const [detailedData, setDetailedData] = useState([]);

const depts = user?.depts;
 const [sources, setSources] = useState([]);
  const { translate } = useLanguage();
  const [dob, setDob] = useState(null); 
  const [dob2, setDob2] = useState(null);
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [reportData, setReportData] = useState([]);
  const [showTable, setShowTable] = useState(false);
  const [loading, setLoading] = useState(false);

useEffect(() => {
  if(!ulbid) return;
  const fetchDepartments = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/fetchDeptConfig?orgId=${ulbid}&dptConfig=${depts || ""}`);
      const data = await res.json();

      // ✅ Check if data is valid array
      if (Array.isArray(data)) {
        const options = data.map(item => ({
          label: item.DEPTNAME,
          value: item.DEPTID,
        }));
        setDepartmentOptions(options);
      } else {
        // 🚫 If backend sends error object
        console.warn("⚠️ Unexpected department data format:", data);
        setDepartmentOptions([]);
      }
    } catch (err) {
      console.error("❌ Error fetching department options:", err);
      setDepartmentOptions([]);
    }
  };

  fetchDepartments();

  // Source Master Fetch
  fetch(`${API_BASE_URL}/fetchSourceMaster`)
    .then((res) => res.json())
    .then((data) => {
      if (Array.isArray(data)) {
        const mappedSources = data.map(item => ({
          label: item.VAR_SOURCEMST_SOURCE,
          value: item.VAR_SOURCEMST_CODE,
        }));
        setSources(mappedSources);
      } else {
        console.warn("⚠️ Unexpected source master format:", data);
        setSources([]);
      }
    })
    .catch((err) => {
      console.error("❌ Error fetching source master:", err);
      setSources([]);
    });

}, [ulbid, depts]);


  const [totals, setTotals] = useState({
    pending_0_7: 0,
    pending_8_14: 0,
    pending_15_21: 0,
    pending_21plus: 0,
    pending_total: 0,
  });
  
  const handleSubmit = async (values) => {
 const formatDate = (date) => {
  const d = new Date(date);
  return `${String(d.getDate()).padStart(2, "0")}-${String(
    d.getMonth() + 1
  ).padStart(2, "0")}-${d.getFullYear()}`;
};

  const fromDate = formatDate(values.dob);
  const toDate = formatDate(values.dob2);
  let deptConfigParam = "";
  if (values.department && values.department !== "null") {
    deptConfigParam = `&deptConfig=${encodeURIComponent(
      JSON.stringify([Number(values.department)])
    )}`;
  } // console.log("Fetching report with params:", { fromDate, toDate, deptConfig, orgId: ulbid });
  setLoading(true);
  try {
    const response = await fetch(
      `${API_BASE_URL}/fetchComplaintSummary?fromDate=${fromDate}&toDate=${toDate}${deptConfigParam}&orgId=${ulbid}`
    );

    const result = await response.json();
    // console.log("Report data received:", result);
    if (!Array.isArray(result)) {
  console.error("API Error:", result);
  setReportData([]);
  return;
}
    const formatted = result.map((item, index) => ({
      srNo: index + 1,
      deptid: item.DEPTID,
      department: item.DEPTNAME,
      received: item.TOTALRECEIVED,
      closed: item.CLOSE_COMP,
      inProcess: item.PENDING,
      pending_0_7: item.VAL_0_7,
      pending_8_14: item.VAL_8_14,
      pending_15_21: item.VAL_15_21,
      pending_21plus: item.VAL_21,
      pending_total: item.PENDING,
    }));

    setReportData(formatted);

    const totals = {
      pending_0_7: 0,
      pending_8_14: 0,
      pending_15_21: 0,
      pending_21plus: 0,
      pending_total: 0,
    };

    formatted.forEach((row) => {
      totals.pending_0_7 += row.pending_0_7;
      totals.pending_8_14 += row.pending_8_14;
      totals.pending_15_21 += row.pending_15_21;
      totals.pending_21plus += row.pending_21plus;
      totals.pending_total += row.pending_total;
    });

    setTotals(totals);
    setShowTable(true); 
  } catch (error) {
    console.error("Error fetching report data:", error);
  } finally {
    setLoading(false);
  }
};

const handleCellClick = async (deptId, deptName, values, flag) => {
  if (loading) return; //prevent multiple clicks while loading
  setSelectedDeptId(deptId);
  setSelectedDeptName(deptName);
console.log("values",values)
console.log("flag",flag)
setDetailedData([]);
setLoading(true) ;
  try {
    const fromDate = moment(values.dob).format("DD-MMM-YYYY");
    const toDate = moment(values.dob2).format("DD-MMM-YYYY");

   const url = new URL(`${API_BASE_URL}/fetchAgingComplaintDetails`);

url.searchParams.append("fromDate", fromDate);
url.searchParams.append("toDate", toDate);
url.searchParams.append("deptId", deptId);
url.searchParams.append("orgId", ulbid);

if (values.Source) {
  url.searchParams.append("complaintSource", values.Source);
}

if (flag) {
  url.searchParams.append("flag", flag);
}
console.log("Fetching details from:", url.toString());
const res = await fetch(url);

    const result = await res.json();
    console.log("res",result)
    setDetailedData(result?.data || []);
  } catch (error) {
    console.error("❌ Failed:", error);
    setDetailedData([]);
  } finally {setLoading(false);}
};

const exportToExcel = () => {
  const table = document.querySelector("table");
  const worksheet = XLSX.utils.table_to_sheet(table);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Complaint Aging");

  // This automatically triggers a download
  XLSX.writeFile(workbook, "Complaint_Aging_Report.xlsx");
};

const fetchLogo = async (ulbId) => {
      try {
        const url = `${API_BASE_URL}/textlogo/${ulbId}`;
        console.log("Fetching logo from:", url);
  
        const response = await axios.get(url);
        console.log("API Response:", response.data);
  
        const { success, data } = response.data;
  
        if (!success || !data?.ULBLOGO || !data?.ABC_MUNICIPAL_TEXT) {
          throw new Error("Invalid logo or municipal text received");
        }
  
        return {
          logo: data.ULBLOGO,
          municipalText: data.ABC_MUNICIPAL_TEXT,
        };
      } catch (error) {
        console.error("❌ Logo fetch error:", error);
        return {
          logo: null,
          municipalText: "not found", // fallback
        };
      }
    };
const exportToPDF = async () => {
  const { logo, municipalText } = await fetchLogo(ulbid);

  const transformedData = reportData.map((item, index) => ({
    srNo: index + 1,
    deptid: item.DEPTID,
    department: item.DEPTNAME,
    received: item.TOTALRECEIVED,
    closed: item.CLOSE_COMP,
    inProcess: item.PENDING,
    pending_0_7: item.VAL_0_7,
    pending_8_14: item.VAL_8_14,
    pending_15_21: item.VAL_15_21,
    pending_21plus: item.VAL_21,
    pending_total:
      item.VAL_0_7 + item.VAL_8_14 + item.VAL_15_21 + item.VAL_21,
  }));

  const transformedTotals = {
    pending_0_7: reportData.reduce((sum, d) => sum + d.VAL_0_7, 0),
    pending_8_14: reportData.reduce((sum, d) => sum + d.VAL_8_14, 0),
    pending_15_21: reportData.reduce((sum, d) => sum + d.VAL_15_21, 0),
    pending_21plus: reportData.reduce((sum, d) => sum + d.VAL_21, 0),
    pending_total: reportData.reduce(
      (sum, d) =>
        sum + d.VAL_0_7 + d.VAL_8_14 + d.VAL_15_21 + d.VAL_21,
      0
    ),
  };

  const blob = await pdf(
    <GrievanceAgingReportPDF
      data={reportData}
      logo={logo}
      municipalText={municipalText}
      fromDate={dob}
      toDate={dob2}
      totals={totals}
    />
  ).toBlob();

  saveAs(blob, "Grievance_Aging_Report.pdf");
};

const getBgColor = (type) => {
  switch (type) {
    case "0_7":
      return "#008000"; // green
    case "8_14":
      return "#ffff00"; // yellow
    case "15_21":
      return "#ffa500"; // orange
    case "21plus":
      return "#ff0000"; // red
    default:
      return "transparent";
  }
};

  return (
    <div className="main">
      <Header />
      <Navbar />
      <div className="form-container">
        <HeaderLabel
          text={translate("Complaint Aging Report")}
          className="header-label"
        />
        <hr />
        <Formik
          initialValues={{ dob: "", dob2: "", department: "", Source: "" }}
          // validationSchema={ValidationSchemas(translate).compagingreport}
          onSubmit={handleSubmit} >
          {({ setFieldValue, values }) => (
            <Form>
              <div className="row">
                <div className="col-12 col-md-4">
                  <Label text={` ${translate("Valid from")} :`} />
                  <CalendarIcon
                  autoSelectFirstOfMonth={true}
                    name="dob"
                    setSelectedDate={(date) => {
                      setDob(date); // keep local state if needed
                      setFieldValue("dob", date); // update Formik with formatted date
                    }}
                    selectedDate={dob}
                    placeholder="DD/MM/YYYY"
                  />
                  <ErrorMessage
                    name="dob"
                    component="div"
                    className="text-danger"
                  />
                </div>
                <div className="col-12 col-md-4">
                  <Label text={` ${translate("Valid Upto")} :`} />
                  <CalendarIcon
                    name="dob2"
                     autoSelectToday={true}
                    setSelectedDate={(date) => {
                      setDob2(date);
                      setFieldValue("dob2", date);
                    }}
                    selectedDate={dob2}
                    placeholder="DD/MM/YYYY"
                  />
                  <ErrorMessage
                    name="dob2"
                    component="div"
                    className="text-danger"
                  />
                </div>
                <div className="col-12 col-md-4">
                  <Label text={` ${translate("Department")} :`} />
                  <Field
                    name="department"
                    type="dropdown" placeholder="ALL"
                    component={InputField} options={departmentOptions}
                  />
                  <ErrorMessage
                    name="department"
                    component="div"
                    className="text-danger"
                  />
                </div>
              </div>
              <div className="row"> <div className="col-12 col-md-4">
                  <Label text={` ${translate("Source")} :`} />
                  <Field
                    name="Source"
                    type="dropdown" placeholder="ALL"
                    component={InputField} options={sources} 
                  />
                  <ErrorMessage
                    name="Source"
                    component="div"
                    className="text-danger"
                  />
                </div></div>
              <div className="button-group">
                <SaveButton type="submit" text={translate("Search")} />
              </div>
             {showTable && (
  <div style={{ overflowX: "auto" }}>
     {!selectedDeptId && (
  <div className="d-flex gap-3 mb-3">
    <SaveButton
      type="button"
      text={translate("Export to Excel")}
      style={{ width: "150px" }}
      onClick={exportToExcel}
    />
    <SaveButton
      type="button"
      text={translate("Export to PDF")}
      onClick={exportToPDF}
    />
  </div>
)}
    {!selectedDeptId ? (
      <div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead style={{ backgroundColor: "#66bee1", textAlign: "center" }}>
            <tr style={{ textAlign: "center" }}>
              <th rowSpan="2">Sr. No.</th>
              <th rowSpan="2">Department</th>
              <th rowSpan="2">Grievance complaint Received</th>
              <th rowSpan="2">Grievance complaint Closed</th>
              <th rowSpan="2">Grievance complaint in Process</th>
              <th colSpan="5">Grievance Pending</th>
            </tr>
            <tr
              style={{
                backgroundColor: "#66bee1",
                color: "black",
                textAlign: "center",
              }}
            >
              <th>0–7</th>
              <th>8–14</th>
              <th>15–21</th>
              <th>21+</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody style={{ textAlign: "center" }}>
            {reportData.map((row, index) => (
              <tr key={index}>
                <td>{row.srNo}</td>
             <td style={{ cursor: "pointer" ,color:"blue", textDecoration:"underline" }}>
  <a onClick={() => handleCellClick(row.deptid, row.department, values, "")}>
    {row.department}
  </a>
</td>
                <td style={{ cursor: "pointer" ,color:"blue", textDecoration:"underline"}}
  onClick={() => handleCellClick(row.deptid, row.department, values, "")} >{row.received}</td>
                <td
  style={{ cursor: "pointer",color:"blue", textDecoration:"underline" }}
  onClick={() => handleCellClick(row.deptid, row.department, values, "Closed")}
>
  {row.closed}
</td>
                <td style={{ cursor: "pointer",color:"blue", textDecoration:"underline" }}
  onClick={() => handleCellClick(row.deptid, row.department, values, "TotalPending")}
  >{row.inProcess}</td>
              <td
  style={{ backgroundColor: getBgColor("0_7"), cursor: "pointer",color:"blue", textDecoration:"underline" }}
  onClick={() => handleCellClick(row.deptid, row.department, values, "Aging0_7")}
>
  {row.pending_0_7}
</td>
<td
  style={{ backgroundColor: getBgColor("8_14"), cursor: "pointer",color:"blue", textDecoration:"underline" }}
  onClick={() => handleCellClick(row.deptid, row.department, values, "Aging8_14")}
>
  {row.pending_8_14}
</td>
<td
  style={{ backgroundColor: getBgColor("15_21"), cursor: "pointer",color:"blue", textDecoration:"underline" }}
  onClick={() => handleCellClick(row.deptid, row.department, values, "Aging15_21")}
>
  {row.pending_15_21}
</td>
<td
  style={{ backgroundColor: getBgColor("21plus"), cursor: "pointer" ,color:"blue", textDecoration:"underline" }}
  onClick={() => handleCellClick(row.deptid, row.department, values, "Aging21")}
>
  {row.pending_21plus}
</td>
               <td
  style={{ cursor: "pointer",color:"blue", textDecoration:"underline" }}
  onClick={() => handleCellClick(row.deptid, row.department, values, "TotalPending")}
>
  {row.pending_total}
</td>
              </tr>
            ))}

            <tr style={{ fontWeight: "bold" }}>
              <td colSpan="5" style={{ textAlign: "right" }}>
                Total Pendency
              </td>
              <td>{totals.pending_0_7}</td>
              <td>{totals.pending_8_14}</td>
              <td>{totals.pending_15_21}</td>
              <td>{totals.pending_21plus}</td>
              <td>{totals.pending_total}</td>
            </tr>
          </tbody>
        </table>
      </div>
    ) : (
      <>
     <div className="d-flex gap-3 mb-2">
  <SaveButton
    onClick={() => setSelectedDeptId(null)}
    text="Reset"
  />
  <SaveButton
    type="button"
    text={translate("Export to Excel")}
    style={{ width: "150px" }}
    onClick={exportToExcel}
  />
</div>
      
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead style={{ backgroundColor: "#8cb7f8", textAlign: "center" }}>
            <tr>
              <th>तक्रार क्र.</th>
              <th>विभाग</th>
              <th>तक्रारीचा प्रकार</th>
              <th>नागरिकांचे नांव</th>
              <th>मोबाईल क्र.</th>
              <th>तक्रार</th>
              <th>तक्रार दिनांक</th>
              <th>तक्रार स्थिती</th>
              <th>तक्रार स्रोत</th>
            </tr>
          </thead>
          <tbody style={{ textAlign: "center" }}>
             {loading ? (
    <tr>
      <td colSpan="10">Loading...</td>
    </tr>
  ) :detailedData.length > 0 ? (
              detailedData.map((item, index) => (
                <tr key={`${item.CMPLNO}-${index}`}>
                  <td>{item.CMPLNO}</td>
                  <td>{item.DEPTNAME}</td>
                  <td>{item.COMPLNTTYP_TYPE.trim()}</td>
                  <td>{item.CUSTNAME}</td>
                  <td>{item.CUSTCNTNO}</td>
                  <td>{item.COMPLAINT}</td>
                  <td>
                   {`${moment(item.CMPLREGDATE).local().format("DD-MM-YYYY hh:mm")}`}
                  </td>
                  <td style={{ color:
      item.CURRENTSTATUS?.toLowerCase() === "closed"
        ? "green"
        : "red",}}
>{item.CURRENTSTATUS}</td>
                  <td>{item.COMPSOURCE}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="10">No complaints found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </>
    )}
  </div>
)}
            </Form>
          )}
        
        </Formik>
      </div>
    </div>
  );
};

export default RptCompAgingReport;
