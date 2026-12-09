import React, { useState, useEffect } from "react";
import Label from "../../../../Components/Label/Label";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
import { useLanguage } from "../../../../Context/LanguageProvider";
import { Formik, Form, Field, ErrorMessage } from "formik";
import Table from "../../../../Components/Table/Table";
import { ValidationSchemas } from "../../../../HOC/Validation/Validation";
import { useAuth } from "../../../../Context/AuthContext";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import CalendarIcon from "../../../../Components/Calendar/CalendarIcon";
import InputField from "../../../../Components/InputField/InputField";
import axios from "axios";
import apiService from "../../../../../apiService";
import config from "../../../../utils/config";
import moment from "moment";
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf"; // Named import!
import autoTable from "jspdf-autotable";
import ComplaintTablePDF from "../../../../Components/PDFButton/ComplaintReportPDF";
import { pdf } from "@react-pdf/renderer";
import { saveAs } from "file-saver";
import { useLoader } from "../../../../Context/LoaderContext";


const RptComplaintDet = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const { translate } = useLanguage();
  const { user } = useAuth();
  const ulbid = user?.ulbId;
  const deptid = user?.deptId;
  const { setLoading} = useLoader();
// const depts = user?.depts
//   ? String(user.depts)
//   : '';
  const depts = user?.depts ?? null;
  console.log("User Departments (depts):", depts);
  const today = new Date();
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const [dob, setDob] = useState(firstDayOfMonth);
  const [dob2, setDob2] = useState(null);
  const [wardOptions, setWardOptions] = useState([]);
  const [statusOptions, setStatusOptions] = useState([]);
  const [deptOptions, setDeptOptions] = useState([]);
  const [complaintTypes, setComplaintTypes] = useState([]);
  const [subTypes, setSubTypes] = useState([]);
  const [sourceTypes, setSourceTypes] = useState([]);
  const [complaintauthData, setComplaintAuthData] = useState([]);
  const [showTable, setShowTable] = useState(false); // ⬅️ control table visibility
  const [selectedDepartmentId, setSelectedDepartmentId] = useState("");
  const [subtypes, setSubtypes] = useState([]);
  const [selectedComplaintId, setSelectedComplaintId] = useState([]);

  useEffect(() => {
    if (!ulbid) return;
    axios
      .get(`${API_BASE_URL}/fetchWardDetailsreports?orgId=${ulbid}`)
      .then((response) => {
        const options = response.data.map((item) => ({
          label: item.VAR_WARD_NAME,
          value: item.NUM_WARD_ID,
        }));
        setWardOptions(options);
      })
      .catch((error) => {
        console.error("Error fetching ward list:", error);
      });

    fetch(`${API_BASE_URL}/fetchComplaintStatusesreport`)
      .then((res) => res.json())
      .then((data) => {
        const formatted = data.map((item) => ({
          label: item.VAR_COMPLTSTS_NAME,
          value: item.VAR_COMPLTSTS_STATUSCODE,
        }));
        setStatusOptions(formatted);
      });

    if (!ulbid || !deptid) return;

    const fetchDepartments = async () => {
      try {
        const res = await axios.get(
          `${API_BASE_URL}/fetchDepartmentsByUlbId?ulbId=${ulbid}`,
        );
        // console.log("Parameters sent for fetching departments:", { ulbid, deptConfigList: depts });
        // console.log("Fetched Departments:", res.data);
        // Format options for dropdown: { label, value }
        const formatted = res.data.map((item) => ({
          label: item.DEPTNAME,
          value: item.DEPTID,
        }));
        setDeptOptions(formatted);
      } catch (error) {
        console.error("Error fetching departments:", error);
      }
    };

    fetchDepartments();

    // axios
    //   .get(`${API_BASE_URL}/getComplaintTypes_tranc`, {
    //     params: { ulbId: ulbid },
    //   })
    //   .then((res) => {
    //     const formatted = res.data.map((item) => ({
    //       label: item.VAR_COMPLNTTYP_TYPE,
    //       value: item.NUM_COMPLNTTYP_ID,
    //     }));
    //     setComplaintTypes(formatted);
    //   })
    //   .catch((err) => console.error("Error fetching complaint types:", err));
  }, [ulbid, deptid]);

  // const fetchComplaintSubtypes = (compTypeId) => {
  //   if (compTypeId) {
  //     fetch(
  //       `${API_BASE_URL}/fetchComplaintSubtypes_reports?compTypeId=${compTypeId}&orgId=${ulbid}`
  //     )
  //       .then((res) => res.json())
  //       .then((data) => {
  //         const mappedSubtypes = data.map((item) => ({
  //           label: item.VAR_COMPLSUBTYPE_SUBTUPE,
  //           value: item.NUM_COMPLSUBTYPE_ID,
  //         }));
  //         setSubTypes(mappedSubtypes);
  //       })
  //       .catch((err) => {
  //         console.error("Error fetching complaint subtypes:", err);
  //         setSubTypes([]);
  //       });
  //   } else {
  //     setSubTypes([]);
  //   }
  // };

   const fetchComplaintTypes = async (departmentId) => {
    try {
      console.log("📥 Fetching complaint types for:", {
        ulbId: ulbid,
        departmentId,
      });
  
      const response = await axios.get(
        `${API_BASE_URL}/fetchComplaintTypes?ulbId=${ulbid}&departmentId=${departmentId}`
      );
  
      console.log("✅ Raw Response Data:", response.data);
  
      const mappedComplaintTypes = response.data.map((type) => ({
        label: type.VAR_COMPLNTTYP_TYPE,
        value: type.NUM_COMPLNTTYP_ID,
      }));
  
      console.log("🧭 Mapped Complaint Type Options:", mappedComplaintTypes);
  
      setComplaintTypes(mappedComplaintTypes);
    } catch (error) {
      console.error("❌ Error fetching complaint types:", error);
    }
  };
  
  
    const fetchSubtypes = async (complaintTypeId) => {
      if (!complaintTypeId) return ;
      
      try {
        const response = await axios.get(
          `${API_BASE_URL}/fetchComplaintSubTypes?ulbId=${ulbid}&complaintTypeId=${complaintTypeId}`
        );
        const mappedSubtypes = response.data.map((type) => ({
          label: type.VAR_COMPLSUBTYPE_SUBTUPE,
          value: type.NUM_COMPLSUBTYPE_ID,
        }));
        setSubtypes(mappedSubtypes);
      } catch (error) {
        console.error("Error fetching subtypes:", error);
      }
    };
  
    useEffect(() => {
      if (selectedDepartmentId) {
        fetchComplaintTypes(selectedDepartmentId);
      }
    }, [selectedDepartmentId, ulbid]);

 const handleDepartmentChange = (e) => {
    const { value } = e.target;
    setSelectedDepartmentId(value);
      setSelectedComplaintId("");
  setComplaintTypes([]);
  setSubtypes([]);
  };
   const handleComplainttypeChange = (e) => {
      const { value } = e.target;
      setSelectedComplaintId(value);
        setSubtypes([]);
    };

    useEffect(() => {
      if (selectedComplaintId) {
        fetchSubtypes(selectedComplaintId);
      }
    }, [selectedComplaintId, ulbid]);

  const fetchSourceDropdown = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/fetchSourceMaster`, {
        params: {}
      });

      if (Number(response.status) === 200 && Array.isArray(response.data) && response.data.length > 0) {
        const formattedSourceOptions = response.data.map((item) => ({
          label: item.VAR_SOURCEMST_SOURCE,
          value: item.VAR_SOURCEMST_CODE
        }));

        setSourceTypes(formattedSourceOptions);
      }
    } catch (error) {
      console.error("Error fetching source dropdown: ", error);
      alert(error.message);
    }
  }

  useEffect(() => {
    fetchSourceDropdown();
  }, []);

  const onSubmit = async (values) => {
      setLoading(true);
    try {
      console.log("Sending complaintType:", values.ctype?.label);
      const selectedComplaint = complaintTypes.find(
        (opt) => String(opt.value) === String(values.ctype)
      );
      const selectedSubComplaint = subtypes.find(
      (opt) =>
        String(opt.value) ===
        String(values.csubtype?.value || values.csubtype)
      );
      const selectedSource = sourceTypes.find(
        (opt) => String(opt.value) === String(values.source)
      );
      const selectedStatus = statusOptions.find(
        (opt) => String(opt.value) === String(values.status)
      );
      const payload = {
        fromDate: moment(new Date(values.fromdate)).isValid()
          ? moment(new Date(values.fromdate)).format("DD-MM-YYYY")
          : null,
        toDate: moment(new Date(values.todate)).isValid()
          ? moment(new Date(values.todate)).format("DD-MM-YYYY")
          : null,
        complaintType: selectedComplaint?.label || null,
        complaintSubType: selectedSubComplaint?.label || null,
        status: selectedStatus?.label || null,
        complaintNo: values.cno || null,
        selectedDept: values.dept ? Number(values.dept) : null,
        // deptConfigList: depts===null ? [] : [Number(depts)],
        deptConfigList :depts && !isNaN(Number(depts)) ? [Number(depts)] : [],
        prabhagIdList: values.ward ? [Number(values.ward)] : [], // or use [Number(values.ward)]
        orgId: Number(ulbid),
        source: selectedSource?.label || null
      };
      console.log("payload", payload);
      const response = await axios.post(
        `${API_BASE_URL}/fetchComplaintReport`,
        payload
      );

      if (response.data.success) {
        const formatted = response.data.data.map((item, index) => ({
          serialno: index + 1,
          cNo: item.CMPNO,
          cdate: item.REGDT,
          ctime: item.COMPLTIME,
          name: item.CUSTNM,
          phoneno: item.CUSTNO,
          address: item.ADDRESS,
          description: item.CMPDESC,
          dept: item.DEPTNM,
          type: item.CMPTYPE,
          subtype: item.CMPSUBTYPE,
          status: item.CMPSTATUS,
          source: item.SOURCE,
          adate: item.ATTAINDATE || "-",
          atime: item.ATTAINTIME || "-",
          remark: item.COMPLREMARK || "-",
          ward: item.PRABHAG_NAME,
        }));
        setComplaintAuthData(formatted);
        setShowTable(true);
      } else {
        setComplaintAuthData([]);
        setShowTable(false);
        alert("No complaints found for the selected filters.");
      }
    } catch (error) {
      console.error("API call failed:", error);
      setComplaintAuthData([]);
      setShowTable(false);
      alert("Failed to fetch complaint report. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadExcel = () => {
    // Map the complaintauthData to match the structure of your headers
    const worksheetData = complaintauthData.map((item, index) => ({
      "Serial No.": index + 1,
      "Complaint No.": item.cNo,
      "Complaint Date": item.cdate,
      "Complaint Time": item.ctime,
      Name: item.name,
      "Phone No.": item.phoneno.toString(),
      Address: item.address,
      Description: item.description,
      Department: item.dept,
      Type: item.type,
      SubType: item.subtype,
      Status: item.status,
      "Attain Date": item.adate,
      "Attain Time": item.atime,
      Remark: item.remark,
      Ward: item.ward,
    }));

    // Convert the data into a worksheet
    const worksheet = XLSX.utils.json_to_sheet(worksheetData);

    // Create a new workbook and append the worksheet
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Complaint Data");

    // Write the workbook to a file
    XLSX.writeFile(workbook, "complaint_data.xlsx");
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

  // const exportToPDF = async () => {
  //   const { logo, municipalText } = await fetchLogo(ulbid);
  //   const doc = new jsPDF("landscape");

  //   // ✅ Add logo (top-left)
  //   if (logo) {
  //     doc.addImage(logo, "PNG", 10, 10, 30, 15); // x, y, width, height
  //   }

  //   // ✅ Add Municipal Text (next to logo)
  //   if (municipalText) {
  //     doc.setFontSize(14);
  //     doc.setFont("helvetica", "bold");
  //     doc.text(municipalText, 45, 18);
  //   }

  //   // ✅ Add Report Title
  //   doc.setFontSize(11);
  //   doc.setFont("helvetica", "normal");
  //   doc.text("Complaint Report", 45, 26); // Slightly below municipal text

  //   // ✅ Add table after some margin
  //   autoTable(doc, {
  //     startY: 35, // Push table down below header
  //     head: [
  //       [
  //         "Serial No.",
  //         "Complaint No.",
  //         "Complaint Date",
  //         "Complaint Time",
  //         "Name",
  //         "Phone No.",
  //         "Address",
  //         "Description",
  //         "Department",
  //         "Type",
  //         "SubType",
  //         "Status",
  //         "Attain Date",
  //         "Attain Time",
  //         "Remark",
  //       ],
  //     ],
  //     body: complaintauthData.map((item) => [
  //       item.serialno,
  //       item.cNo,
  //       item.cdate,
  //       item.ctime,
  //       item.name,
  //       item.phoneno,
  //       item.address,
  //       item.description,
  //       item.dept,
  //       item.type,
  //       item.subtype,
  //       item.status,
  //       item.adate,
  //       item.atime,
  //       item.remark,
  //     ]),
  //     styles: { fontSize: 7 },
  //     headStyles: { fillColor: [22, 160, 133] },
  //   });

  //   // ✅ Save the PDF
  //   doc.save("complaint-report.pdf");
  // };
  const exportToPDF = async () => {
    const { logo, municipalText } = await fetchLogo(ulbid); // logo: base64, text: Marathi
    const blob = await pdf(
      <ComplaintTablePDF
        data={complaintauthData}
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
        <HeaderLabel
          text={translate("तक्रार तपशील")}
          className="header-label"
        />
        <hr />
        <Formik
          initialValues={{
            ward: "",
            fromdate: firstDayOfMonth,
            todate: "",
            status: "",
            ctype: "",
            csubtype: "",
            cno: "",
            dept: "",
            source: ""
          }}
          // validationSchema={ValidationSchemas(translate).complaintdet}
          onSubmit={onSubmit}
        >
          {({ setFieldValue }) => (
            <Form className="main-form">
              {/* First Row: Ward, From Date, To Date */}
              <div className="row justify-content-center mb-4">
                <div className="col-12 col-md-4 mb-3">
                  <Label
                    className="mb-3"
                    text={
                      <>
                        {translate("Ward")} :{" "}
                        <span className="required">*</span>{" "}
                      </>
                    }
                  />
                  <Field
                    name="ward"
                    type="dropdown"
                    component={InputField}
                    options={wardOptions}
                    placeholder="ALL"
                  />
                  <ErrorMessage
                    name="ward"
                    component="div"
                    className="text-danger"
                  />
                </div>
                <div className="col-12 col-md-4 mb-3">
                  <Label
                    className="mb-3"
                    text={
                      <>
                        {translate("From Date")} :{" "}
                        <span className="required">*</span>{" "}
                      </>
                    }
                  />
                  <CalendarIcon
                    name="fromdate"
                    setSelectedDate={(date) => {
                      setDob(date);
                      setFieldValue("fromdate", date);
                    }}
                    selectedDate={dob}
                    placeholder="DD/MM/YYYY"
                  />
                  <ErrorMessage
                    name="fromdate"
                    component="div"
                    className="text-danger mt-4"
                  />
                </div>
                <div className="col-12 col-md-4 mb-3">
                  <Label
                    className="mb-3"
                    text={
                      <>
                        {translate("To Date")} :{" "}
                        <span className="required">*</span>
                      </>
                    }
                  />
                  <CalendarIcon
                    name="todate"
                    autoSelectToday={true}
                    setSelectedDate={(date) => {
                      setDob2(date);
                      setFieldValue("todate", date);
                    }}
                    selectedDate={dob2}
                    placeholder="DD/MM/YYYY"
                  />
                  <ErrorMessage
                    name="todate"
                    component="div"
                    className="text-danger mt-4"
                  />
                </div>
              </div>

              {/* Second Row: Status, Complaint Type, Complaint SubType */}
              <div className="row justify-content-center mb-4">
                <div className="col-12 col-md-4 mb-3">
                  <Label
                    className="mb-3"
                    text={<>{translate("Status")} : </>}
                  />
                  <Field
                    name="status"
                    type="dropdown"
                    options={statusOptions}
                    component={InputField}
                  />
                  <ErrorMessage
                    name="status"
                    component="div"
                    className="text-danger"
                  />
                </div>
                <div className="col-12 col-md-4 mb-3">
                  <Label
                    className="mb-3"
                    text={<>{translate("Complaint Type")} : </>}
                  />
                  <Field
                    name="ctype"
                    type="dropdown"
                    options={complaintTypes}
                    component={InputField}
                   onChange={handleComplainttypeChange}
                  />
                  <ErrorMessage
                    name="ctype"
                    component="div"
                    className="text-danger"
                  />
                </div>
                <div className="col-12 col-md-4 mb-3">
                  <Label
                    className="mb-3"
                    text={<>{translate("Complaint SubType")} : </>}
                  />
                  <Field
                    name="csubtype"
                    type="dropdown"
                    component={InputField}
                    options={subtypes}
                  />
                  <ErrorMessage
                    name="csubtype"
                    component="div"
                    className="text-danger"
                  />
                </div>
              </div>

              {/* Third Row: Complaint No., Department */}
              <div className="row justify-content-center mb-4">
                <div className="col-12 col-md-4 mb-3">
                  <Label
                    className="mb-3"
                    text={<>{translate("Complaint No.")} : </>}
                  />
                  <Field name="cno" component={InputField} />
                  <ErrorMessage
                    name="cno"
                    component="div"
                    className="text-danger"
                  />
                </div>
                <div className="col-12 col-md-4 mb-3">
                  <Label
                    className="mb-3"
                    text={<>{translate("Department")} : </>}
                  />
                  <Field
                    name="dept"
                    type="dropdown"
                    options={deptOptions}
                    component={InputField}
                     onChange={handleDepartmentChange}
                  />
                  <ErrorMessage
                    name="dept"
                    component="div"
                    className="text-danger"
                  />
                </div>
                <div className="col-12 col-md-4 mb-3">
                  <Label
                    className="mb-3"
                    text={<>{translate("Source")} : </>}
                  />
                  <Field
                    name="source"
                    type="dropdown"
                    options={sourceTypes}
                    component={InputField}
                  />
                  <ErrorMessage
                    name="source"
                    component="div"
                    className="text-danger"
                  />
                </div>
              </div>

              {/* Button Group */}
              <div className="button-group text-center">
                <SaveButton type="submit" text={translate("Submit")} />
              </div>
            </Form>
          )}
        </Formik>
        {showTable && (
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
              />{" "}
            </div>
            <Table
              id="table-to-export"
              headers={[
                "Serial No.",
                "Complaint No.",
                "Complaint Date",
                "Complaint Time",
                "Name",
                "Phone No.",
                "Address",
                "Description",
                "Department",
                "Type",
                "SubType",
                "Status",
                "Source",
                "Attain Date",
                "Attain Time",
                "Remark",
                "Ward",
              ]}
              data={complaintauthData}
              keyMapping={{
                "Serial No.": "serialno",
                "Complaint No.": "cNo",
                "Complaint Date": "cdate",
                "Complaint Time": "ctime",
                Name: "name",
                "Phone No.": "phoneno",
                Address: "address",
                Description: "description",
                Department: "dept",
                Type: "type",
                SubType: "subtype",
                Status: "status",
                Source: "source",
                "Attain Date": "adate",
                "Attain Time": "atime",
                Remark: "remark",
                Ward: "ward",
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};
export default RptComplaintDet;
