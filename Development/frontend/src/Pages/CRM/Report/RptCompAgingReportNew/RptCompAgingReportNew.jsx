import React, { useState, useEffect } from "react";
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
// import GrievanceAgingReportPDF from "../../../../Components/PDFButton/GrievanceAgingReportPDF";
import AgingReportPDF from "../../../../Components/PDFButton/AgingReportPDF";

const RptCompAgingReportNew = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const { user } = useAuth();
  const navigate = useNavigate();
  // console.log(user);
  const ulbid = user?.ulbId;
  const deptId = user?.deptId;
  const [selectedDeptId, setSelectedDeptId] = useState(null);
  const [selectedDeptName, setSelectedDeptName] = useState("");
  const [detailedData, setDetailedData] = useState([]);
  const [loading, setLoading] = useState(false);

  const depts = user?.depts;
  const [sources, setSources] = useState([]);
  const { translate } = useLanguage();
  const [dob, setDob] = useState(null);
  const [dob2, setDob2] = useState(null);
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [reportData, setReportData] = useState([]);
  const [showTable, setShowTable] = useState(false);
  useEffect(() => {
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

  }, [ulbid, depts]);

  const headers = [
    "विभागाचे नाव",
    "एकूण",
    "बंद",
    "प्रलंबित",
    "Escalation",
    "मागणी",
  ];

  const keyMapping = {
    "विभागाचे नाव": "department",
    "एकूण": "total",
    "बंद": "closed",
    "प्रलंबित": "pending",
    "Escalation": "escalation",
    "मागणी": "demand",
  };

  // const customCellRenderer = {
  //   closed: (value) => (
  //     <div style={{ backgroundColor: "green", color: "#fff", textAlign: "center" }}>
  //       <span style={{
  //         textDecoration: "underline",
  //         cursor: "pointer",
  //       }}>{value}</span>
  //     </div>
  //   ),
  //   pending: (value) => (
  //     <div style={{ backgroundColor: "yellow", textAlign: "center" }}>
  //       <span style={{
  //         textDecoration: "underline",
  //         cursor: "pointer",
  //       }}>{value}</span>
  //     </div>
  //   ),
  //   escalation: (value) => (
  //     <div style={{ backgroundColor: "red", color: "#fff", textAlign: "center" }}>
  //       <span style={{
  //         textDecoration: "underline",
  //         cursor: "pointer",
  //       }}>{value}</span>
  //     </div>
  //   ),
  //   department: (value) => (
  //     <span style={{ color: "#2a9d8f", fontWeight: "bold" }}>
  //       <span style={{
  //         textDecoration: "underline",
  //         cursor: "pointer",
  //       }}>{value}</span>
  //     </span>
  //   ),
  //   demand: (value) => (
  //     <span>
  //       <span style={{
  //         textDecoration: "underline",
  //         cursor: "pointer",
  //       }}>{value}</span>
  //     </span>
  //   ),
  //   total: (value) => (
  //     <span>
  //       <span style={{
  //         textDecoration: "underline",
  //         cursor: "pointer",
  //       }}>{value}</span>
  //     </span>
  //   ),
  // };

  const customCellRenderer = {
    closed: (value, row, index) => {
      const isTotalRow = row.isTotal;

      if (isTotalRow) {
        return <span>{value}</span>;
      }

      return (
        <div style={{ backgroundColor: "green", color: "#fff", textAlign: "center" }}>
          <span style={{ color: "#2a9d8f", fontWeight: "bold" }} >
            <span style={{ textDecoration: "underline", cursor: "pointer" }} onClick={() => {
              navigate("/HomePage/frmDashCompAgingdetails", {
                state: {
                  departmentName: row.department,
                  deptId: row.id,
                  status: "Close",
                  fromDate: dob,
                  toDate: dob2
                }
              })
            }}>
              {value}
            </span>
          </span>

        </div>
      );
    },

    pending: (value, row) => {
      const isTotalRow = row.isTotal;

      return isTotalRow ? (
        <span>{value}</span>
      ) : (
        <div style={{ backgroundColor: "yellow", textAlign: "center" }}>
          <span style={{ color: "#2a9d8f", fontWeight: "bold" }} >
            <span style={{ textDecoration: "underline", cursor: "pointer" }} onClick={() => {
              navigate("/HomePage/frmDashCompAgingdetails", {
                state: {
                  departmentName: row.department,
                  deptId: row.id,
                  status: "Pending",
                  fromDate: dob,
                  toDate: dob2
                }
              })
            }}>
              {value}
            </span>
          </span>

        </div>
      );
    },

    escalation: (value, row) => {
      const isTotalRow = row.isTotal;

      return isTotalRow ? (
        <span>{value}</span>
      ) : (
        <div style={{ backgroundColor: "red", color: "#fff", textAlign: "center" }}>
          <span style={{ color: "#2a9d8f", fontWeight: "bold" }} >
            <span style={{ textDecoration: "underline", cursor: "pointer" }} onClick={() => {
              navigate("/HomePage/frmDashCompAgingdetails", {
                state: {
                  departmentName: row.department,
                  deptId: row.id,
                  status: "Escalation",
                  fromDate: dob,
                  toDate: dob2
                }
              })
            }}>
              {value}
            </span>
          </span>

        </div>
      );
    },

    department: (value, row) => {
      const isTotalRow = row.isTotal;

      return isTotalRow ? (
        <span style={{ fontWeight: "bold" }}>{value}</span>
      ) : (
        <span style={{ color: "#2a9d8f", fontWeight: "bold" }} >
          <span style={{ textDecoration: "underline", cursor: "pointer" }} onClick={() => {
            navigate("/HomePage/frmDashCompAgingdetails", {
              state: {
                departmentName: row.department,
                deptId: row.id,
                status: "Department",
                fromDate: dob,
                toDate: dob2
              }
            })
          }}>
            {value}
          </span>
        </span>
      );
    },

    total: (value, row) => {
      const isTotalRow = row.isTotal;
      return isTotalRow ? <span>{value}</span> : (
        <span style={{ color: "#2a9d8f", fontWeight: "bold" }} >
          <span style={{ textDecoration: "underline", cursor: "pointer" }} onClick={() => {
            navigate("/HomePage/frmDashCompAgingdetails", {
              state: {
                departmentName: row.department,
                deptId: row.id,
                status: "Total",
                fromDate: dob,
                toDate: dob2
              }
            })
          }}>
            {value}
          </span>
        </span>

      );
    },

    demand: (value, row) => {
      const isTotalRow = row.isTotal;
      return isTotalRow ? <span>{value}</span> : (
        <span style={{ color: "#2a9d8f", fontWeight: "bold" }} >
          <span style={{ textDecoration: "underline", cursor: "pointer" }} onClick={() => {
            navigate("/HomePage/frmDashCompAgingdetails", {
              state: {
                departmentName: row.department,
                deptId: row.id,
                status: "Demand",
                fromDate: dob,
                toDate: dob2
              }
            })
          }}>
            {value}
          </span>
        </span>

      );
    },
  };

  const [totals, setTotals] = useState({
    total: 0,
    closed: 0,
    pending: 0,
    escalation: 0,
    demand: 0,
  });

  const tableData = [
    ...reportData,
    {
      department: "Total :",
      total: totals.total,
      closed: totals.closed,
      pending: totals.pending,
      escalation: totals.escalation,
      demand: totals.demand,
      isTotal: true
    },
  ];

  const handleSubmit = async (values) => {
    const formatDate = (date) => {
      const d = new Date(date);
      return `${String(d.getDate()).padStart(2, "0")}-${String(
        d.getMonth() + 1
      ).padStart(2, "0")}-${d.getFullYear()}`;
    };

    try {
      setLoading(true);

      const payload = {
        orgId: Number(ulbid),
        fromDate: formatDate(values.dob),
        toDate: formatDate(values.dob2),
        deptId: values.department || null,
      };

      const res = await fetch(`${API_BASE_URL}/getAgingComplaintSummary`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (!result.success) {
        alert(result.message);
        return;
      }

      if (result.data.length === 0) {
        alert("No records found");
        return;
      }

      const formatted = result.data.map((item) => ({
        id: item.DEPTID,
        department: item.DEPTNAME,
        total: item.TOTAL,
        closed: item.CLOSE1,
        pending: item.PENDING,
        escalation: item.ES,
        demand: item.DEMAND,
      }));

      setReportData(formatted);

      const totalCalc = formatted.reduce(
        (acc, row) => {
          acc.total += row.total;
          acc.closed += row.closed;
          acc.pending += row.pending;
          acc.escalation += row.escalation;
          acc.demand += row.demand;
          return acc;
        },
        { total: 0, closed: 0, pending: 0, escalation: 0, demand: 0 }
      );

      setTotals(totalCalc);
      setShowTable(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const exportToExcel = () => {
    const exportData = tableData.map((row) => ({
      "Department": row.department,
      "Total": row.total,
      "Closed": row.closed,
      "Pending": row.pending,
      "Escalation": row.escalation,
      "Demand": row.demand,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Aging Summary");

    XLSX.writeFile(workbook, "Aging_Report.xlsx");
  };

  // const exportToPDF = (reportData, totals) => {
  //   const doc = new jsPDF({
  //     orientation: "landscape",
  //     unit: "pt",
  //     format: "A3",
  //   });

  //   const headers = [
  //     [
  //       { content: "Sr. No.", rowSpan: 2 },
  //       { content: "Department", rowSpan: 2 },
  //       { content: "Grievance complaint Received", rowSpan: 2 },
  //       { content: "Grievance complaint Closed", rowSpan: 2 },
  //       { content: "Grievance complaint in Process", rowSpan: 2 },
  //       { content: "Grievance Pending", colSpan: 5 },
  //     ],
  //     [
  //       { content: "0–7" },
  //       { content: "8–14" },
  //       { content: "15–21" },
  //       { content: "21+" },
  //       { content: "Total" },
  //     ],
  //   ];

  //   const rows = reportData.map((row) => [
  //     row.srNo,
  //     row.department,
  //     row.received,
  //     row.closed,
  //     row.inProcess,
  //     row.pending_0_7,
  //     row.pending_8_14,
  //     row.pending_15_21,
  //     row.pending_21plus,
  //     row.pending_total,
  //   ]);

  //   // Add total row at the end
  //   rows.push([
  //     "",
  //     "",
  //     "",
  //     "",
  //     "Total Pendency",
  //     totals.pending_0_7,
  //     totals.pending_8_14,
  //     totals.pending_15_21,
  //     totals.pending_21plus,
  //     totals.pending_total,
  //   ]);

  //   autoTable(doc, {
  //     head: headers,
  //     body: rows,
  //     startY: 40,
  //     styles: { fontSize: 8, cellPadding: 4 },
  //     headStyles: { fillColor: [224, 240, 244], textColor: 20 },
  //     theme: "grid",
  //   });

  //   doc.save("Grievance_Aging_Report.pdf");
  // };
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
  // const exportToPDF = () => {
  //   const doc = new jsPDF();

  //   doc.text("Aging Complaint Summary", 14, 15);

  //   const tableColumn = [
  //     "Department",
  //     "Total",
  //     "Closed",
  //     "Pending",
  //     "Escalation",
  //     "Demand",
  //   ];

  //   const tableRows = tableData.map((row) => [
  //     row.department,
  //     row.total,
  //     row.closed,
  //     row.pending,
  //     row.escalation,
  //     row.demand,
  //   ]);

  //   autoTable(doc, {
  //     head: [tableColumn],
  //     body: tableRows,
  //     startY: 20,
  //     styles: { halign: "center" },
  //     // headStyles: { fillColor: [74, 134, 184] },
  //   });

  //   doc.save("Aging_Report.pdf");
  // };


  const exportToPDF = async () => {
    try {
      setLoading(true);

      // Optional: fetch logo + municipal text
      const { municipalText } = await fetchLogo(ulbid);

      // Prepare data with srNo (important)
      const formattedData = reportData.map((item, index) => ({
        srNo: index + 1,
        department: item.department,
        total: item.total,
        closed: item.closed,
        pending: item.pending,
        escalation: item.escalation,
        demand: item.demand,
      }));

      const blob = await pdf(
        <AgingReportPDF
          data={formattedData}
          totals={totals}
          municipalText={municipalText}
          fromDate={dob}
          toDate={dob2}
        />
      ).toBlob();

      saveAs(blob, "Aging_Report.pdf");

    } catch (error) {
      console.error("❌ PDF generation failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main">
      <Header />
      <Navbar />
      <div className="form-container">
        <HeaderLabel
          text={translate("Aging Report")}
          className="header-label"
        />
        <hr />
        <Formik
          initialValues={{ dob: "", dob2: "", department: "", }}
          // validationSchema={ValidationSchemas(translate).compagingreport}
          onSubmit={handleSubmit} >
          {({ setFieldValue, values }) => (
            <Form>
              <div className="row">
                <div className="col-12 col-md-4">
                  <Label text={` ${translate("From Date")} :`} />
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
                  <Label text={` ${translate("To Date")} :`} />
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

              <div className="button-group">
                <SaveButton type="submit" text={translate("Search")} />
              </div>
              {showTable && (
                <div style={{ overflowX: "auto" }}>
                  <div className="d-flex gap-3 mb-3">
                    <SaveButton type="button" text="Export To Excel" onClick={exportToExcel} />
                    <SaveButton type="button" text="Export To Pdf" onClick={exportToPDF} />
                  </div>

                  <Table
                    id="aging-summary-table"
                    headers={headers}
                    data={tableData}
                    keyMapping={keyMapping}
                    showCheckboxInHeader={false}
                    customCellRenderer={customCellRenderer}
                  />
                </div>
              )}
            </Form>
          )}

        </Formik>
      </div>
    </div>
  );
};

export default RptCompAgingReportNew;
