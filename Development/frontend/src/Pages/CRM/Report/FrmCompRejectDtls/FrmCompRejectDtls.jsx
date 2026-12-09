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
import apiService from "../../../../../apiService";
import { Link } from "react-router-dom";
import * as XLSX from 'xlsx';
import { pdf } from "@react-pdf/renderer";
import { saveAs } from "file-saver";
import ComplaintRejectPDF from "../../../../Components/PDFButton/ComplaintRejectPDF";
const FrmCompRejectDtls = () => { 
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const { translate } = useLanguage();
    const { user } = useAuth();
    const ulbId = user?.ulbId;
    const deptid = user?.deptId;
    const depts=user?.depts;
    const prabhagid = user?.collcenterid;
    const [wards, setWards] = useState([]);
    const [fromdate, setFromDate] = useState(null);
    const [todate, setToDate] = useState(null);
    const [complaintrejectdtlsData, setComplaintrejectdtlsData] = useState([])
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
      if (!ulbId) return;
      const fetchWards = async () => {
        try {
          const response = await axios.get(`${API_BASE_URL}/getActiveWards_tr?orgId=${ulbId}`);
          const mappedWards = response.data.map(item => ({
            label: item.VAR_WARD_NAME,
            value: item.NUM_WARD_ID
          }));
          setWards(mappedWards);
        } catch (error) {
          console.error("Error fetching wards:", error);
        }
      };
    
      fetchWards();
    }, [ulbId]);
    
   const formatDateForOracle = (date) => {
  const d = new Date(date);
  const day = d.getDate(); // No leading zero
  const monthNames = [
    "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
    "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"
  ];
  const month = monthNames[d.getMonth()];
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
};

    const formatDateTime = (dateString) => {
      const date = new Date(dateString);
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
    
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
    
      return `${day}-${month}-${year} ${hours}:${minutes}`;
    };
const handleRejectedComplaints = async (values) => {
  try {
    setSubmitted(false);

    const params = {
      txtToDate: formatDateForOracle(values.todate),
      txtFromDate: formatDateForOracle(values.fromdate),
      ulbid: ulbId,
    };

    console.log("Params for API:", params);

    const response = await axios.get(`${API_BASE_URL}/getRejectedComplaints`, {
      params,
    });

    const result = response.data?.data || [];

    // 🧹 Client-side filtering
    const filtered = result.filter((item) => {
      const cmpnoMatch = values.cno?.trim()
        ? item.CMPNO?.toLowerCase().includes(values.cno.trim().toLowerCase())
        : true;

      const deptMatch = depts && !isNaN(Number(depts))
        ? item.DEPID === Number(depts)
        : true;

      const wardMatch = values.ward?.trim()
        ? item.PRABHAGID?.toString() === values.ward.trim()
        : true;

      return cmpnoMatch && deptMatch && wardMatch;
    });

    if (filtered.length === 0) {
      alert("No records found.");
      setComplaintrejectdtlsData([]);
      setSubmitted(true);
      return;
    }

    const mapped = filtered.map((item, index) => ({
      ...item,
      "sr.no.": index + 1,
      Details: (
        <Link
          to="#"
          onClick={(e) => {
            e.preventDefault();
            sessionStorage.setItem("complaintData", JSON.stringify(item));
            window.open(
              "/RptSingleCompRejctDetails",
              "_blank",
              "width=1000,height=600,resizable=yes,scrollbars=yes"
            );
          }}
        >
          View
        </Link>
      ),
      REGDT: formatDateTime(item.REGDT),
      CHECKDATE: formatDateTime(item.CHECKDATE),
    }));

    setComplaintrejectdtlsData(mapped);
    setSubmitted(true);
  } catch (error) {
    console.error("Error fetching rejected complaints:", error);
    alert("Something went wrong while fetching rejected complaints.");
    setSubmitted(true);
  }
};


 const handleDownloadExcel = () => {
      // Map the complaintauthData to match the structure of your headers
      const worksheetData = complaintrejectdtlsData.map((item, index) => ({
        "अनुक्रमांक.": index + 1,
        "तक्रार क्र.": item.CMPNO,
        "नांव": item.CUSTNM,
        "मोबाईल क्र.": item.CUSTNO,
        "तक्रार दिनांक": item.REGDT,
        "वर्णन": item.CMPDESC,
        "तक्रारीचा प्रकार": item.CMPTYPE,
        "विभाग": item.DEPTNM,
        "स्थिती": item.CMPSTATUS,
        "नाकारणे दिनांक": item.CHECKDATE,
        "नाकारणे": item.CHECKEDSTATUS,
        "कारण": item.CHECREJECTREASON,
      "तपशील": `=HYPERLINK("${API_BASE_URL}/RptSingleCompRejctDetails?id=${item.CMPNO}", "View")`
      }));
    
      // Convert the data into a worksheet
      const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    
      // Create a new workbook and append the worksheet
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Complaint Data");
    
      // Write the workbook to a file
      XLSX.writeFile(workbook, "ComplaintRejectDetails.xlsx");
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
    const { logo, municipalText } = await fetchLogo(ulbId); // logo: base64, text: Marathi

  const blob = await pdf(
    <ComplaintRejectPDF data={complaintrejectdtlsData}  logo={logo}
      municipalText={municipalText}  fromDate={fromdate}
       toDate={todate}/>
  ).toBlob();
  saveAs(blob, "ComplaintRejectReport.pdf");
};
    
    return (
        <div className="main">
        <Header />
        <Navbar />
        <div className="form-container">
          <HeaderLabel text={translate("Complaint Reject")} className="header-label" />
          <hr />
          <Formik 
          initialValues={{ward:"",fromdate:"",todate:""}}
          // validationSchema={ValidationSchemas(translate).complaintclosed}
          onSubmit={handleRejectedComplaints}>
            {({ setFieldValue }) => (
              <Form className="main-form ">
                <div className="row justify-content-center mb-3 gy-3" style={{gap:"25px"}}>
                <div className="col-12 col-md-4">
                <Label className="mb-3" text={<>{translate("Ward")} :  </>} />            
                  <Field name="ward" type="dropdown" component={InputField} options={wards} placeholder="ALL"/>
                    <ErrorMessage name="ward" component="div" className="text-danger" />
                </div>
                <div className="col-12 col-md-4">
                <Label className="mb-3" text={<>{translate("Complaint No.")} :  </>} />            
                  <Field name="cno"  component={InputField} />
                    {/* <ErrorMessage name="cno" component="div" className="text-danger" /> */}
                </div>
                </div>
                <div className="row justify-content-center mb-3 gy-3" style={{gap:"25px"}}>
                <div className="col-12 col-md-4">
                  <Label className="mb-3" text={<> {translate("From Date")} :  </>}/>
                  <CalendarIcon 
                  autoSelectToday={true}
                    name="fromdate"
                    setSelectedDate={(date) => {
                      setFromDate(date);
                      setFieldValue("fromdate", date);
                    }}
                    selectedDate={fromdate}
                    placeholder="DD/MM/YYYY"
                  />
                    <ErrorMessage name="fromdate" component="div" className="text-danger mt-4" />
                </div>
                <div className="col-12 col-md-4">
                <Label className="mb-3" text={<>{translate("To Date")} : </> }/>
                  <CalendarIcon
                  autoSelectToday={true}
                    name="todate"
                    setSelectedDate={(date) => {
                      setToDate(date);
                      setFieldValue("todate", date);
                    }}
                    selectedDate={todate}
                    placeholder="DD/MM/YYYY"
                  />
                    <ErrorMessage name="todate" component="div" className="text-danger mt-4" />
                  </div>
                  </div>
                  
                <div className="button-group">
              <SaveButton type="submit" text={translate("Search")}/>
            </div>
              </Form>
            )}
          </Formik>
 {submitted && (
  complaintrejectdtlsData.length > 0 ? (
    <div>
      <div className="button-group">
        <SaveButton
          type="button"
          text={translate("Export to Excel")}
          style={{ width: "150px" }}
          onClick={handleDownloadExcel}
        />
        <SaveButton
          type="button"
          text={translate("Export to PDF")}
          onClick={exportToPDF}
        />
      </div>

      <Table
        headers={[
          "Serial No.",
          "Complaint No.",
          "Name",
          "Mobile No.",
          "Complaint Date",
          "Description",
          "Complaint Type",
          "Department",
          "Complaint Status",
          "Reject Date",
          "Reject",
          "Reason",
          "Details"
        ]}
        data={complaintrejectdtlsData}
        keyMapping={{
          "Serial No.": "sr.no.",
          "Complaint No.": "CMPNO",
          "Name": "CUSTNM",
          "Mobile No.": "CUSTNO",
          "Complaint Date": "REGDT",
          "Description": "CMPDESC",
          "Complaint Type": "CMPTYPE",
          "Department": "DEPTNM",
          "Complaint Status": "CMPSTATUS",
          "Reject Date": "CHECKDATE",
          "Reject": "CHECKEDSTATUS",
          "Reason": "CHECREJECTREASON",
          "Details": "Details"
        }}
      />
    </div>
  ) : (
    <p>{translate("No data found")}</p>
  )
)}

        </div>
      </div>
      
  );
};
export default FrmCompRejectDtls;