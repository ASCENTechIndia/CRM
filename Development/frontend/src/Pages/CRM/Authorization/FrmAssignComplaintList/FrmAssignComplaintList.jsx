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
import Table from "../../.././../Components/Table/Table";
import apiService from "../../../../../apiService";
import { useAuth } from "../../../../Context/AuthContext";
import "./FrmAssignComplaintList.css";
import { Link } from "react-router-dom";
import * as XLSX from "xlsx";
import { useLoader } from "../../../../Context/LoaderContext";
import axios from "axios";

const FrmAssignComplaintList = () => {
  const { translate } = useLanguage();
  const { user } = useAuth();
  const { setLoading } = useLoader();
  const ulbId = user?.ulbId;
  const depts = user?.depts;
  const deptId = user?.deptId;
  const prabhagId = user?.collcenterid;
  const navigate = useNavigate();
  const [dob1, setDob1] = useState(new Date("2022-04-01")); // ✅ default
  const [dob2, setDob2] = useState(null);
  const [wardOptions, setWardOptions] = useState([]);
  const [selectedWardOptions, setSelectedwardOptions] = useState([]);
  const [complaintList, setComplaintList] = useState([]);
  const [complaintNo, setComplaintNo] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  useEffect(() => {
    if (!ulbId) return;
    apiService
      .get("getWardList_tra", { orgId: ulbId })
      .then((res) => {
        const options = Array.isArray(res.data)
          ? res.data.map((ward) => ({
              label: ward.WARDNAME,
              value: ward.WARDID,
            }))
          : [];

        setWardOptions(options);
      })
      .catch((err) => {
        console.error("Failed to fetch ward list:", err);
      });
  }, [ulbId]);

  const formatDate = (date) => {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const handleWardChange = (e) => {
    const { value } = e.target;
    setSelectedwardOptions(value);
  };
  // console.log("Depts", depts)

  const handleSearch = () => {
    setSubmitted(true);

    const params = {};

    // ✅ Pass complaintNo if entered
    if (complaintNo.trim()) {
      params.complaintNo = complaintNo.trim();
    } else {
      // ✅ Only pass dates if complaintNo is NOT present
      if (dob1) params.fromDate = formatDate(dob1);
      if (dob2) params.toDate = formatDate(dob2);
    }

    // ✅ Optional filters
    // console.log("depts", deptId, typeof(depts));
    params.deptIds = depts === null || depts === undefined || depts === "" || depts === "null"
    ? deptId
    : depts;

    params.prabhagIds =
      selectedWardOptions &&
      !isNaN(Number(selectedWardOptions)) &&
      Number(selectedWardOptions) !== 0
        ? Number(selectedWardOptions)
        : "";

    // ✅ Validation
    if (!complaintNo.trim() && (!dob1 || !dob2 || !ulbId)) {
      alert("Please select From Date, To Date.");
      return;
    }

    params.ulbId = Number(ulbId);

    console.log("Search Params:", params);

    setLoading(true);

    axios
      .get(`${API_BASE_URL}/FilteredComplaints`, { params })
      .then((res) => {
        let resultData = res.data?.data || [];

        const mappeddata = resultData.map((item) => ({
          ...item,
          selects: (
            <Link
              to="/Transactions/FrmAssignComplaintMst"
              state={{ complaintData: item }}
              className="text-primary"
            >
              Select
            </Link>
          ),
        }));

        setComplaintList(mappeddata);
      })
      .catch((err) => {
        console.error("Error fetching complaint list:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleDownload = () => {
    if (!complaintList || complaintList.length === 0) {
      alert("No data found to download the Excel."); // ✅ Show alert
      return; // ❌ Stop further execution
    }
    const worksheetData = complaintList.map((item, index) => ({
      "तक्रार क्र.": item.VAR_COMPLNT_CMPLNO,
      "नागरिकांचे नाव": item.VAR_COMPLNT_CUSTNAME,
      "मोबाईल क्र.": item.NUM_COMPLNT_CUSTCNTNO,
      विभाग: item.DEPTNAME,
      तक्रार: item.VAR_COMPLNT_COMPLAINT,
      "Current Status": item.VAR_COMPLTSTS_NAME,
      "तक्रार दिनांक": item.DAT_COMPLNT_CMPLREGDATE,
    }));

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const columnCount = Object.keys(worksheetData[0] || {}).length;
    const columnWidth = 25;
    worksheet["!cols"] = Array(columnCount).fill({ wch: columnWidth });
    Object.keys(worksheet).forEach((cell) => {
      if (cell[0] === "!") return;
      worksheet[cell].s = {
        alignment: {
          horizontal: "center",
          vertical: "center",
        },
      };
    });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Assign Complaints");

    const fileName = `AssignComplaintRpt.xlsx`;

    XLSX.writeFile(workbook, fileName);
  };

  useEffect(() => {
    if (ulbId) {
      handleSearch();
    }
  }, [ulbId]);

  return (
    <div className="main">
      <Header />
      <Navbar />
      <div className="form-container">
        <HeaderLabel
          text={translate("तक्रार नियुक्त यादी")}
          className="header-label"
        />
        <hr />
        <Formik
          initialValues={{
            ward: "",
            complaintNo: "",
            fromDate: "",
            toDate: "",
          }}
          onSubmit={handleSearch}
        >
          <Form className="main-form">
            <div className="row g-3">
              <div className="col-12 col-md-5">
                <Label
                  className="label1"
                  text={
                    <>
                      {" "}
                      <span>{translate("Ward")} :</span>
                      <span className="required"> *</span>{" "}
                    </>
                  }
                />
                <Field
                  name="ward"
                  component={InputField}
                  type="dropdown"
                  placeholder="ALL"
                  className="form-control"
                  options={wardOptions}
                  onChange={handleWardChange}
                />
                <ErrorMessage
                  name="ward"
                  component="div"
                  className="text-danger"
                />
              </div>
              <div className="col-12 col-md-5">
                <Label
                  className="label1"
                  text={
                    <>
                      <span>{translate("Complaint No.")} :</span>
                    </>
                  }
                />
                <Field
                  name="complaintNo"
                  component={InputField}
                  placeholder={translate("Enter complaint No")}
                  className="form-control"
                  onChange={(e) => setComplaintNo(e.target.value)}
                />
              </div>
            </div>
            <div className="row">
              <p>OR</p>
            </div>
            <div className="row g-5">
              <div className="col-12 col-md-5">
                <Label
                  text={
                    <>
                      <span>{translate("From Date")} :</span>
                    </>
                  }
                />
                <CalendarIcon
                  // autoSelectToday={true}
                  selectedDate={dob1}
                  setSelectedDate={(date) => setDob1(date)}
                />
              </div>
              <div className="col-12 col-md-5">
                <Label
                  className="label1"
                  text={
                    <>
                      <span>{translate("To Date")} :</span>
                    </>
                  }
                />
                <CalendarIcon
                  selectedDate={dob2}
                  autoSelectToday={true}
                  setSelectedDate={(date) => setDob2(date)}
                />
              </div>
            </div>
            <div className="button-group">
              <SaveButton type="submit" text={translate("Search")} />
              <SaveButton
                type="button"
                text={translate("Export to Excel")}
                style={{ width: "150px" }}
                onClick={handleDownload}
              />
            </div>
          </Form>
        </Formik>
        {submitted && complaintList.length === 0 ? (
          <p style={{ textAlign: "center", marginTop: "50px", color: "black" }}>
            {translate("No data Found.")}
          </p>
        ) : complaintList.length > 0 ? (
          <div className="container-fluid p-0">
            <div className="w-200">
              <Table
                headers={[
                  translate("निवडा"),
                  translate("तक्रार दिनांक"),
                  translate("तक्रार क्र."),
                  translate("नागरिकांचे नाव"),
                  translate("मोबाईल क्र."),
                  translate("विभाग"),
                  translate("Current Status"),
                  translate("तक्रार"),
                ]}
                data={complaintList}
                keyMapping={{
                  निवडा: "selects",
                  "तक्रार दिनांक": "DAT_COMPLNT_CMPLREGDATE",
                  "तक्रार क्र.": "VAR_COMPLNT_CMPLNO",
                  "नागरिकांचे नाव": "VAR_COMPLNT_CUSTNAME",
                  "मोबाईल क्र.": "NUM_COMPLNT_CUSTCNTNO",
                  विभाग: "DEPTNAME",
                  "Current Status": "VAR_COMPLTSTS_NAME",
                  तक्रार: "VAR_COMPLNT_COMPLAINT",
                }}
              />
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default FrmAssignComplaintList;
