import React, { useState, useEffect } from "react";
import Label from "../../../../Components/Label/Label";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
import { useLanguage } from "../../../../Context/LanguageProvider";
import { Formik, Form, Field, ErrorMessage } from "formik";
import Table from "../../../../Components/Table/Table"
import { ValidationSchemas } from "../../../../HOC/Validation/Validation";
import { useAuth } from "../../../../Context/AuthContext";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import CalendarIcon from "../../../../Components/Calendar/CalendarIcon"
import InputField from "../../../../Components/InputField/InputField";
import axios from "axios";
import * as XLSX from 'xlsx';
import { saveAs } from "file-saver";
import apiService from "../../../../../apiService";

const RptEscalationComp = () => {
     const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
        const { translate } = useLanguage();
        const [fromDate, setFromDate] = useState(null);
        const [toDate, setToDate] = useState(null);  
          const { user } = useAuth();
        const ulbId = user?.ulbId;
        const depts = user?.depts;
        const deptId=user?.deptId;
        // console.log("User Info:", { ulbId, deptId, depts })
        const [wardOptions, setWardOptions] = useState([]);
        const [levelOptions, setLevelOptions] = useState([]);
        const [tableData, setTableData] = useState([]);
        const [viewMode, setViewMode] = useState("summary"); // summary | details
const [detailsData, setDetailsData] = useState([]);
const [finalData, setFinalData] = useState([]);
const [selectedComplaintType, setSelectedComplaintType] = useState("");
const [selectedDept, setSelectedDept] = useState(null);
const [filters, setFilters] = useState({});
const [loading, setLoading] = useState(false);
const [isSearched, setIsSearched] = useState(false);

const exportToExcel = (data, fileName) => {
  if (!data || data.length === 0) {
    alert("No data to export");
    return;
  }

  // Convert JSON → Sheet
  const worksheet = XLSX.utils.json_to_sheet(data);

  // Create Workbook
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Report");

  // Convert to buffer
  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  // Save file
  const blob = new Blob([excelBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
  });

  saveAs(blob, `${fileName}.xlsx`);
};

  useEffect(() => {
      if (ulbId) {
        apiService
          .get(`fetchWardList`,{ulbId:ulbId})
          .then(response => {
            const options = response.data.map(item => ({
              label: item.VAR_WARD_NAME,
              value: item.NUM_WARD_ID
            }));
            setWardOptions(options);
          })
          .catch(error => {
            console.error('Error fetching ward list:', error);
          });

            apiService
    .get("getLevels") // your backend route
    .then((response) => {
      const options = response.data.data.map((item) => ({
        label: item.VAR_LEVEL_LEVEL,
        value: item.NUM_LEVEL_ID,
      }));

      setLevelOptions(options);
    })
    .catch((error) => {
      console.error("Error fetching level list:", error);
    });
      }
    }, [ulbId]);
    const formatDate = (date) => {
      if (!date) return "";
      const d = new Date(date);
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      return `${day}-${month}-${year}`;
    };

    const handleSearch = async (values) => {
  try {
    setLoading(true);
     setIsSearched(true);
    if(!values.level){ 
      alert("Please select Level.")
      return;}
  setFilters(values);
  const finalDeptIds =
  !depts || depts === "null" || depts === "" ? deptId : depts;

const payload = {
  orgId: ulbId,
  levelId: values.level,
  deptIds: depts,
  prabhagIds: values.ward || "-1",
  fromDate: formatDate(values.fromdate),
  toDate: formatDate(values.todate),
};

    console.log("payload", payload)
    const res = await apiService.post("getPendingSummary", payload);

    if (res?.data?.success) {
      const formatted = res.data.data.map((item, index) => ({
        srNo: index + 1,
        deptname: item.DEPTNAME,
        pending: item.PENDING,
        deptid: item.DEPTID, // ⚠️ IMPORTANT for next click
      }));
setTableData(formatted)
    } else {
      setTableData([]);
    }

  } catch (error) {
    console.error("Error fetching report:", error);
    
  } finally {
    setLoading(false);
  }
};
const handlePendingClick = async (row) => {
  // console.log("ROW DATA:", row);
  const deptIdValue = row.DEPTID || row.deptid;

if (!deptIdValue) {
  console.error("❌ deptId missing in row:", row);
  return;
}
  try {
    setLoading(true);

    const payload = {
      orgId: ulbId,
      levelId: filters.level,
      deptIds: Number(row.deptid), // ✅ only selected dept,
      prabhagIds: filters.ward || "-1",
      fromDate: formatDate(filters.fromdate),
      toDate: formatDate(filters.todate),
    };
    console.log("pending details payload",payload)
    const res = await apiService.post("getPendingDetails", payload);

    if (res?.data?.success) {
      const formatted = res.data.data.map((item, index) => ({
        srNo: index + 1,
        complaintType: item.COMPLNTTYP_TYPE,
        pending: Number(item.PENDING),
        complaintTypeId: item.NUM_COMPLNTTYP_ID, // ⚠️ IMPORTANT for next click
        depid: item.DEPTID, // ⚠️ IMPORTANT for next click
      }));

      const total = formatted.reduce((sum, row) => sum + row.pending, 0);

      formatted.push({
        srNo: "",
        complaintType: "Total",
        pending: total,
        isTotal: true,
      });

      setDetailsData(formatted);
      setSelectedDept(row); // ✅ store dept for next level
      setViewMode("details");
    }

  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false);
  }
};
const handleComplaintTypeClick = async (row) => {
  // console.log("Complaint Type Row Data:", row);
  try {
    setLoading(true);

    const payload = {
      orgId: ulbId,
      deptId: row.depid, // ✅ correct dept
      complaintTypeId: row.complaintTypeId,
      prabhagIds: filters.ward || "-1",
      fromDate: formatDate(filters.fromdate),
      toDate: formatDate(filters.todate),
    };
    console.log("escalted payload",payload)
    const res = await apiService.post("getComplaintDetailsByDept", payload);
    console.log("rees",res)
    if (res?.data?.success) {
      const formatted = res.data.data.map((item, index) => ({
        srNo: index + 1,
        cmpno: item.CMPNO,
        date: item.REGDT,
        time: item.COMPLTIME,
        description: item.COMPDESC,
        days: item.DATEDIFF,
      }));

      setFinalData(formatted);
      setSelectedComplaintType(row.complaintType);
      setViewMode("list");
    }

  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false);
  }
};
const headers = ["Sr.No", "Department Name", "Complaints Pending"];

const keyMapping = {
  "Sr.No": "srNo",
  "Department Name": "deptname",
  "Complaints Pending": "pending",
};

const detailsHeaders = ["Sr.No", "Complaint Type", "Complaints Pending"];

const detailsKeyMapping = {
  "Sr.No": "srNo",
  "Complaint Type": "complaintType",
  "Complaints Pending": "pending",
};
const finalHeaders = [
  "Sr.No",
  "Complaint No",
  "Date",
  "Time",
  "Description",
  "Days"
];

const finalKeyMapping = {
  "Sr.No": "srNo",
  "Complaint No": "cmpno",
  "Date": "date",
  "Time": "time",
  "Description": "description",
  "Days": "days",
};
  return (
        <div className="main">
        <Header />
        <Navbar />
        <div className="form-container">
          <HeaderLabel text={translate("Escalated Complaint Details")} className="header-label" />
          <hr />
          <Formik 
          initialValues={{ward:"",fromdate:null,todate:null,level:""}}
          // validationSchema={ValidationSchemas(translate).complaintclosed}
          onSubmit={handleSearch}
           >
            {({ setFieldValue }) => (
              <Form className="main-form ">
                <div className="row justify-content-center mb-3 gy-3" style={{gap:"25px"}}>
                <div className="col-6 col-md-4">
                <Label className="mb-3" text={<>{translate("Ward")} : <span className="required">*</span> </>} />            
                  <Field name="ward" type="dropdown" component={InputField} options={wardOptions} placeholder="ALL"/>
                    <ErrorMessage name="ward" component="div" className="text-danger" />
                </div>

                    <div className="col-6 col-md-3">
                  <Label className="mb-3" text={<> {translate("From Date")} : <span className="required">*</span> </>}/>
                  <CalendarIcon 
                    autoSelectFirstOfMonth={true}
                     name="fromdate"
                    setSelectedDate={(date) => {
                      setFromDate(date);
                      setFieldValue("fromdate", date);
                    }}
                    selectedDate={fromDate}
                    placeholder="DD/MM/YYYY"
                  />
                    <ErrorMessage name="fromdate" component="div" className="text-danger mt-4" />
                </div>
                <div className="col-6 col-md-3">
                <Label className="mb-3" text={<>{translate("To Date")} : <span className="required">*</span></> }/>
                  <CalendarIcon
                  autoSelectToday={true}
                    name="todate"
                    setSelectedDate={(date) => {
                      setToDate(date);
                      setFieldValue("todate", date);
                    }}
                    selectedDate={toDate}
                    placeholder="DD/MM/YYYY"
                  />
                    <ErrorMessage name="todate" component="div" className="text-danger mt-4" />
                  </div>
                   <div className="col-6 col-md-4">
                <Label className="mb-3" text={<>{translate("Level")} : <span className="required">*</span> </>} />            
                  <Field name="level" type="dropdown" component={InputField} options={levelOptions} />
                    <ErrorMessage name="level" component="div" className="text-danger" />
                </div>
                  </div>
                <div className="button-group">
              <SaveButton type="submit" text={translate("Search")} style={{marginBottom:"0px"}}  />
            </div>
              </Form>
            )}
          </Formik>
        <div className="table-container mt-4">
         {((viewMode === "summary" && tableData.length > 0) ||
  (viewMode === "details" && detailsData.length > 0) ||
  (viewMode === "list" && finalData.length > 0)) && (
  <div className="d-flex justify-content-end mb-2">
    <button
      className="btn btn-primary"
      onClick={() => {
        if (viewMode === "summary") {
          exportToExcel(tableData, "Dept_Pending_Summary");
        } else if (viewMode === "details") {
          exportToExcel(detailsData, "Complaint_Type_Details");
        } else {
          exportToExcel(finalData, "Complaint_List");
        }
      }}
    >
      Export to Excel
    </button>
  </div>
)}
  {loading ? (
    <p>Loading...</p>
  ) : viewMode === "summary" ? (
    tableData.length > 0 ? (
      <Table
        id="pendingSummaryTable"
        headers={headers}
        data={tableData}
        keyMapping={keyMapping}
        showCheckboxInHeader={false}
        columnStyles={{
          "Complaints Pending": { color: "teal", textDecoration:"underline", cursor: "pointer"},
        }}
        customCellRenderer={{
          pending: (value, row) => (
            <span
              style={{ color: "teal", textDecoration:"underline", cursor: "pointer" }}
              onClick={() => handlePendingClick(row)}
            >
              {value}
            </span>
          ),
        }}
      />
    ) :  isSearched ? (
    <p className="text-center">No data found</p>
  ) : null   // ✅ NOTHING before search

  ) : viewMode === "details" ? (
    <>
      {/* 🔙 Back Button */}
      <button
        className="btn btn-success mb-3"
        onClick={() => setViewMode("summary")}
      >
        Back
      </button>

      <h5 className="text-center mb-3">
        Complaint Type Wise Details
      </h5>

      <Table
  id="detailsTable"
  headers={detailsHeaders}
  data={detailsData}
  keyMapping={detailsKeyMapping}
  showCheckboxInHeader={false}
  customCellRenderer={{
    pending: (value, row) => (
      row.isTotal ? (
        value
      ) : (
        <span
          style={{
            color: "teal",
            fontWeight: "bold",
            cursor: "pointer",
            textDecoration: "underline"
          }}
          onClick={() => handleComplaintTypeClick(row)}
        >
          {value}
        </span>
      )
    ),
  }}
/>
    </>
  ):(
     <>
      <button onClick={() => setViewMode("details")} className="btn btn-success mb-3">
        Back
      </button>

      <h5 className="text-center mb-3">
        Escalated Complaint Details
      </h5>

      <Table
        id="finalTable"
        headers={finalHeaders}
        data={finalData}
        keyMapping={finalKeyMapping}
        showCheckboxInHeader={false}
      />
    </>
  )}
</div>
         
        </div>
      </div>
      
  );
}

export default RptEscalationComp
