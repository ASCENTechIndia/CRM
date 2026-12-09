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
import moment from "moment";
import * as XLSX from "xlsx";
import { pdf } from "@react-pdf/renderer";
import { saveAs } from "file-saver";
import autoTable from "jspdf-autotable";
import { Link } from "react-router-dom";
import { inputHandlers } from "../../../../HOC/Validation/InputValidations";
import apiService from "../../../../../apiService";
import ComplaintSearchTable from "../../../../Components/PDFButton/ComplaintSearchReport";

const RptSearchComp = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const { user } = useAuth();
  const ulbid = user?.ulbId;
  const deptId = user?.deptId;
  const depts = user?.depts;
  const { translate } = useLanguage();
  const [dob, setDob] = useState(null);
  const [dob2, setDob2] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [wardOptions, setWardOptions] = useState([]);
  const [statusOptions, setStatusOptions] = useState([]);
  const [complaintTypes, setComplaintTypes] = useState([]);
  const [subTypes, setSubTypes] = useState([]);
  const [tableData, setTableData] = useState([]);
  const [showTable, setShowTable] = useState(false);

  useEffect(() => {
    if (!ulbid) return;

    const fetchDepartments = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/fetchDepartmentConfig`, {
          params: { ulbId: ulbid },
        });

        const formatted = res.data.map((dept) => ({
          label: dept.DEPTNAME,
          value: dept.DEPTID,
        }));

        setDepartments(formatted);
      } catch (err) {
        console.error("Failed to fetch departments", err);
      }
    };

    axios
      .get(`${API_BASE_URL}/fetchWardDetails`, { params: { ulbId: ulbid } })
      .then((response) => {
        const options = response.data.map((item) => ({
          label: item.VAR_WARD_NAME,
          value: item.NUM_WARD_ID,
        }));
        console.log(options);
        setWardOptions(options);
      })
      .catch((error) => {
        console.error("Error fetching ward list:", error);
      });

    fetch(`${API_BASE_URL}/fetchComplaintStatus`)
      .then((res) => res.json())
      .then((data) => {
        const formatted = data.map((item) => ({
          label: item.VAR_COMPLTSTS_NAME,
          value: item.VAR_COMPLTSTS_STATUSCODE,
        }));
        setStatusOptions(formatted);
      });

    if (ulbid) fetchDepartments();
  }, [ulbid]);

  const fetchComplaintTypes = (deptId) => {
    if (deptId) {
      fetch(
        `${API_BASE_URL}/fetchComplaintTypes_reports?deptId=${deptId}&orgId=${ulbid}`
      )
        .then((res) => res.json())
        .then((data) => {
          const mappedComplaintTypes = data.map((item) => ({
            label: item.VAR_COMPLNTTYP_TYPE,
            value: item.NUM_COMPLNTTYP_ID,
          }));
          setComplaintTypes(mappedComplaintTypes);
        })
        .catch((err) => {
          console.error("Error fetching complaint types:", err);
        });
    }
  };
  const fetchComplaintSubtypes = (compTypeId) => {
    if (compTypeId) {
      fetch(
        `${API_BASE_URL}/fetchComplaintSubtypes_reports?compTypeId=${compTypeId}&orgId=${ulbid}`
      )
        .then((res) => res.json())
        .then((data) => {
          const mappedSubtypes = data.map((item) => ({
            label: item.VAR_COMPLSUBTYPE_SUBTUPE,
            value: item.NUM_COMPLSUBTYPE_ID,
          }));
          setSubTypes(mappedSubtypes);
        })
        .catch((err) => {
          console.error("Error fetching complaint subtypes:", err);
          setSubTypes([]);
        });
    } else {
      setSubTypes([]);
    }
  };

  const handleSubmit = async (values, { setSubmitting }) => {
    console.log("Submitted status:", values.status);
    try {
      const fromDate = values.dob
        ? moment(values.dob).format("DD-MM-YYYY")
        : "";
      const toDate = values.dob2
        ? moment(values.dob2).format("DD-MM-YYYY")
        : "";
      // const statusLabel = statusOptions.find(opt => opt.value === values.status)?.label || "";

      const prabhagIds = values.ward?.value ? [Number(values.ward.value)] : [];

      const queryParams = new URLSearchParams({
        fromDate,
        toDate,
        citizenName: values.cname || "",
        contactNumber: values.mobileno || "",
        complaintSubtypeId: values.stype || "",
        complaintTypeId: values.ctype || "",
        status:
          statusOptions.find((opt) => opt.value === values.status)?.label || "",
        complaintNumber: values.complaintno || "",
        departmentId: values.department || "",
        prabhagIds: prabhagIds.join(","),
        ulbId: ulbid,
        ...(depts && depts !== "null" ? { departmentConfigIds: depts } : {}),
      }).toString();

      console.log("payload", queryParams);

      const res = await fetch(
        `${API_BASE_URL}/fetchComplaintDetails_r?${queryParams}`
      );
      const data = await res.json();

      if (!Array.isArray(data)) {
        throw new Error("API did not return an array");
      }

      const formatted = data.map((item, index) => ({
        serialno: index + 1,
        cNo: item.CMPNO,
        name: item.CUSTNM,
        phoneno: item.CUSTNO,
        cdate: moment(item.REGDT).format("DD-MM-YYYY"),
        description: item.CMPDESC,
        type: item.CMPTYPE,
        subtype: item.CMPSUBTYPE,
        dept: item.DEPTNM,
        status: item.CMPSTATUS,
        details: (
          <span
            className="popup-link"
            onClick={() =>
              window.open(
                `/Reports/RptSingleCompDetails?cmpno=${item.CMPNO}`,
                "_blank",
                "width=900,height=600,scrollbars=yes,resizable=yes"
              )
            }
            style={{
              color: "blue",
              textDecoration: "underline",
              cursor: "pointer",
            }}
          >
            View
          </span>
        ),
      }));

      setTableData(formatted);
      setShowTable(true);
    } catch (err) {
      console.error("Error fetching complaints:", err);
      setShowTable(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownload = () => {
    if (!tableData || tableData.length === 0) return;

    // Prepare the data for export
    const worksheetData = tableData.map((row, index) => ({
      "Serial No.": index + 1,
      "Complaint No.": row.cNo,
      Name: row.name,
      "Phone No.": row.phoneno,
      "Complaint Date": row.cdate,
      Description: row.description,
      Type: row.type,
      SubType: row.subtype,
      Department: row.dept,
      Status: row.status,
      Details: typeof row.details === "string" ? row.details : "View",
    }));

    // Create worksheet
    const worksheet = XLSX.utils.json_to_sheet(worksheetData);

    // Set column width (optional)
    const columnCount = Object.keys(worksheetData[0] || {}).length;
    const columnWidth = 25;
    worksheet["!cols"] = Array(columnCount).fill({ wch: columnWidth });

    // Create workbook and export file
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Complaints");

    XLSX.writeFile(workbook, "complaints_report.xlsx");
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
  const handleExportPDF = () => {
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "pt",
      format: "A3",
    });

    const headers = [
      "Serial No.",
      "Name",
      "Phone No.",
      "Complaint Date",
      "Description",
      "Department",
      "Status",
    ];

    // Convert tableData (with JSX) into plain text for PDF
    const rows = tableData.map((item) => [
      item.serialno,
      item.name,
      item.phoneno,
      item.cdate,
      item.description,
      item.dept,
      item.status,
    ]);

    autoTable(doc, {
      head: [headers],
      body: rows,
      styles: { fontSize: 8, overflow: "linebreak" },
      headStyles: { fillColor: [22, 160, 133] },
    });

    doc.save("Complaint_Report.pdf");
  };
  const exportToPDF = async () => {
    const { logo, municipalText } = await fetchLogo(ulbid); // logo: base64, text: Marathi
    const blob = await pdf(
      <ComplaintSearchTable
        data={tableData}
        logo={logo}
        municipalText={municipalText}
      />
    ).toBlob();

    saveAs(blob, "complaint-report.pdf");
  };

  return (
    <div className="main">
      <Header />
      <Navbar />
      <div className="form-container">
        <HeaderLabel text={translate("तक्रार शोधा")} className="header-label" />
        <hr />
        <Formik
          initialValues={{
            ward: "",
            cname: "",
            email: "",
            complaintno: "",
            department: "",
            status: "",
            ctype: "",
            stype: "",
            dob: "",
            dob2: "",
            mobileno: "",
          }}
          // validationSchema={ValidationSchemas(translate).searchcomp}
          onSubmit={handleSubmit}
        >
          {({ setFieldValue, values }) => (
            <Form className="main-form">
              <div className="row">
                <div className="col-12 col-md-6">
                  <Label
                    text={
                      <>
                        {" "}
                        {translate("Ward")} :{" "}
                        <span className="required">*</span>
                      </>
                    }
                  />
                  <Field
                    name="ward"
                    type="dropdown"
                    placeholder="ALL"
                    options={wardOptions}
                    component={InputField}
                    className="form-control"
                  />
                  <ErrorMessage
                    name="ward"
                    component="div"
                    className="text-danger"
                  />
                </div>
                <div className="col-12 col-md-6">
                  <Label text={<> {translate("Citizen's Name")} : </>} />
                  <Field
                    name="cname"
                    component={InputField}
                    className="form-control"
                  />
                  <ErrorMessage
                    name="cname"
                    component="div"
                    className="text-danger"
                  />
                </div>
              </div>
              <div className="row">
                <div className="col-12 col-md-6">
                  <Label text={<> {translate("Email")} : </>} />
                  <Field
                    name="email"
                    component={InputField}
                    className="form-control"
                  />
                  <ErrorMessage
                    name="email"
                    component="div"
                    className="text-danger"
                  />
                </div>
                <div className="col-12 col-md-6">
                  <Label text={<> {translate("Complaint No.")} :</>} />
                  <Field
                    name="complaintno"
                    component={InputField}
                    className="form-control"
                  />
                  <ErrorMessage
                    name="complaintno"
                    component="div"
                    className="text-danger"
                  />
                </div>
              </div>
              <div className="row">
                <div className="col-12 col-md-6">
                  <Label text={<> {translate("Department")} : </>} />
                  <Field
                    name="department"
                    type="dropdown"
                    options={departments}
                    component={InputField}
                    className="form-control"
                    onChange={async (e) => {
                      const { value } = e.target;
                      setFieldValue("department", value);
                      fetchComplaintTypes(value); // Fetch complaint types based on selected department
                    }}
                  />
                  <ErrorMessage
                    name="department"
                    component="div"
                    className="text-danger"
                  />
                </div>
                <div className="col-12 col-md-6">
                  <Label text={<> {translate("Status")} : </>} />
                  <Field
                    name="status"
                    type="dropdown"
                    component={InputField}
                    className="form-control"
                    options={statusOptions}
                  />
                  <ErrorMessage
                    name="status"
                    component="div"
                    className="text-danger"
                  />
                </div>
              </div>
              <div className="row">
                <div className="col-12 col-md-6">
                  <Label text={<> {translate("Complaint Type")} : </>} />
                  <Field
                    name="ctype"
                    type="dropdown"
                    component={InputField}
                    className="form-control"
                    options={complaintTypes}
                    onChange={(e) => {
                      const value = e.target.value;
                      setFieldValue("ctype", value);
                      setFieldValue("stype", ""); // Reset subtype
                      fetchComplaintSubtypes(value); // Fetch based on complaint type
                    }}
                  />
                  <ErrorMessage
                    name="ctype"
                    component="div"
                    className="text-danger"
                  />
                </div>
                <div className="col-12 col-md-6">
                  <Label text={<> {translate("Complaint SubType")} : </>} />
                  <Field
                    name="stype"
                    type="dropdown"
                    component={InputField}
                    className="form-control"
                    options={subTypes}
                  />
                  <ErrorMessage
                    name="stype"
                    component="div"
                    className="text-danger"
                  />
                </div>
              </div>
              <div className="row">
                <div className="col-12 col-md-4">
                  <Label text={` ${translate("Valid from")} :`} />
                  <CalendarIcon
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
                  <Label text={`${translate("Valid Upto")} :`} />
                  <CalendarIcon
                    name="dob2"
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
                  <Label text={` ${translate("Mobile No.")} :`} />
                  <Field
                    name="mobileno"
                    component={InputField}
                    restrictInput={inputHandlers.phone}
                  />
                  <ErrorMessage
                    name="mobileno"
                    component="div"
                    className="text-danger"
                  />
                </div>
              </div>
              <div className="button-group">
                <SaveButton type="submit" text={translate("Submit")} />
              </div>
            </Form>
          )}
        </Formik>
        {showTable && (
          <div>
            {" "}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "7vh",
                gap: "15px",
                marginTop: 0,
              }}
            >
              <SaveButton
                type="button"
                text={translate("Export to Excel")}
                style={{ width: "150px" }}
                onClick={handleDownload}
              />
              <SaveButton
                type="button"
                text={translate("Export to PDF")}
                onClick={exportToPDF}
              />
            </div>
            <div className="container-fluid p-0 ">
              <style>
                {`
                .table-container {
  width: 100%;
  overflow-x: hidden !important;   
  overflow-y: auto !important;
}

.table-container table {
  width: 100%;
  table-layout: fixed;            
}
.table-container thead th {
  position: sticky;
                }
                  .table td,
                  .table th {
                    vertical-align: middle;
                    word-break: break-word;
                    white-space: normal !important;
                    padding: 0.5rem !important;
                  }

                  /* Align 2nd column (Complaint No.) left */
                  .table-container table td:nth-child(2),
                  .table-container table th:nth-child(2) {
                    text-align: left !important;
                  }

                  /* Enable vertical scroll only, prevent cutoff on right */
                 .scroll-wrapper {
  display: block;      
  height: 500px;       
  overflow-y: auto;      
  overflow-x: hidden;    
  padding-right: 8px;
}
                `}
              </style>

             <div >
                <Table className="table-container scroll-wrapper"
                  headers={[
                    "Serial No.",
                    "Complaint No.",
                    "Name",
                    "Phone No.",
                    "Complaint Date",
                    "Description",
                    "Type",
                    "SubType",
                    "Department",
                    "Status",
                    "Details",
                  ]}
                  keyMapping={{
                    "Serial No.": "serialno",
                    "Complaint No.": "cNo",
                    Name: "name",
                    "Phone No.": "phoneno",
                    "Complaint Date": "cdate",
                    Description: "description",
                    Type: "type",
                    SubType: "subtype",
                    Department: "dept",
                    Status: "status",
                    Details: "details",
                  }}
                  data={tableData}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RptSearchComp;
