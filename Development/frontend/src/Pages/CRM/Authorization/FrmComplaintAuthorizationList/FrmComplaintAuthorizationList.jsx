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
import CalendarIcon from "../../../../Components/Calendar/CalendarIcon";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import apiService from "../../../../../apiService";
import { Link, useLocation } from "react-router-dom";
import { useLoader } from "../../../../Context/LoaderContext";
import axios from "axios";

const FrmComplaintAuthorizationList = () => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const incomingApplino =
    searchParams.get("applino") ||
    searchParams.get("complaintNo") ||
    searchParams.get("cmplno") ||
    location.state?.applino ||
    location.state?.complaintNo ||
    localStorage.getItem("applino");

  const { translate } = useLanguage();
  const { setLoading } = useLoader();
  const today = new Date();
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const [dob, setDob] = useState(null);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  const [fromDate, setFromDate] = useState(firstDayOfMonth);
  const [toDate, setToDate] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [complaintauthData, setComplaintAuthData] = useState([]);
  const { user } = useAuth();
  const userId = user?.userId;
  const ulbId = user?.ulbId;
  const deptId = user?.deptId;
  // const [deptId, setDeptId] = useState("");
  const [allDeptIds, setAllDeptIds] = useState("");
  console.log(ulbId, userId);

  // Auto-fetch complaint details when navigated with applino / complaintNo
  useEffect(() => {
    if (!incomingApplino) return;

    const fetchComplaintByAppliNo = async () => {
      try {
        setLoading(true);
        const orgUlbId = ulbId || localStorage.getItem("ulbId") || 2;
        console.log("🔍 [FrmComplaintAuthorizationList] Auto-fetching complaint details for applino:", incomingApplino);

        const response = await axios.get(`${API_BASE_URL}/fetchLatestComplaint`, {
          params: {
            complaintNo: incomingApplino,
            ulbId: orgUlbId,
          },
        });

        console.log("✅ [FrmComplaintAuthorizationList] Auto-fetched Complaint Response:", response.data);
        if (response.data && Array.isArray(response.data)) {
          setComplaintAuthData(response.data);
        } else if (response.data && typeof response.data === "object") {
          setComplaintAuthData([response.data]);
        }
      } catch (error) {
        console.error("❌ Error auto-fetching complaint by applino:", error);
      } finally {
        setSubmitted(true);
        setLoading(false);
      }
    };

    fetchComplaintByAppliNo();
  }, [incomingApplino, ulbId]);

  useEffect(() => {
    if (!ulbId || !userId) return;
    const fetchDepartments = async () => {
      try {
        const response = await axios.get(
          `${API_BASE_URL}/fetchUserDepartments`,
          {
            params: {
              userId: userId,
              ulbId: ulbId,
            },
          },
        );

        if (response.data?.DEPT) {
          // Sometimes DEPT is comma-separated string
          const deptArray = response.data.DEPT.split(",").map((d) => d.trim());
          const selectedDeptId = deptArray[0];
          // setDeptId(selectedDeptId); // optional, only if needed
          setAllDeptIds(deptArray); // ✅ store as array
        }
      } catch (error) {
        console.error("Error fetching departments:", error);
      }
    };

    fetchDepartments();
  }, [ulbId, userId]);

  console.log(deptId);

  const formatDate = (date) => {
    if (!date) return "";
    const d = new Date(date);
    const year = d.getFullYear();
    const month = `${d.getMonth() + 1}`.padStart(2, "0");
    const day = `${d.getDate()}`.padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!fromDate || !toDate) {
      console.warn("⚠️ Missing dates:", { fromDate, toDate });
      return;
    }

    // 🧩 Normalize department ID
    let finalDeptIds = "";
    if (deptId) {
      finalDeptIds = deptId;
    } else if (Array.isArray(allDeptIds) && allDeptIds.length > 0) {
      finalDeptIds = allDeptIds.join(",");
    } else if (typeof allDeptIds === "string" && allDeptIds.trim() !== "") {
      finalDeptIds = allDeptIds;
    }

    if (!finalDeptIds) {
      console.warn("⚠️ Missing department info:", { deptId, allDeptIds });
      return;
    }

    const payload = {
      fromDate: formatDate(fromDate),
      toDate: formatDate(toDate),
      ulbId,
      deptId: finalDeptIds,
    };

    console.log("📤 Fetching complaints with →", payload);

    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/fetchLatestComplaint`, {
        params: payload,
      });
      console.log("✅ Complaint Response:", response.data);
      setComplaintAuthData(response.data);
    } catch (error) {
      console.error("❌ Error fetching complaints:", error);
      setComplaintAuthData([]);
    } finally {
      setSubmitted(true);
      setLoading(false);
    }
  };

  console.log(allDeptIds);
  const formattedData = complaintauthData.map((item) => {
    const queryParams = new URLSearchParams({
      data: JSON.stringify(item),
      deptIds: Array.isArray(allDeptIds) ? allDeptIds.join(",") : allDeptIds,
      applino: item.VAR_COMPLNT_CMPLNO || incomingApplino || "",
    }).toString();

    return {
      ...item,
      DAT_COMPLNT_INSDATE: item.DAT_COMPLNT_INSDATE
        ? new Date(item.DAT_COMPLNT_INSDATE).toLocaleDateString("en-GB")
        : "",
      Select: (
        <Link to={`/Transactions/FrmComplaintAuthorisationMst?${queryParams}`}>
          Select
        </Link>
      ),
    };
  });
  return (
    <div className="main">
      <Header />
      <Navbar />
      <div className="form-container">
        <HeaderLabel
          text={translate("तक्रार अधिकृतता यादी")}
          className="header-label"
        />
        <hr />
        <Formik
          initialValues={{
            fromDate: null,
            toDate: null,
          }}
          validationSchema={ValidationSchemas(translate).authlist}
        >
          {({ setFieldValue }) => (
            <Form className="main-form ">
              <div
                className="row  justify-content-center g-3"
                style={{ gap: "25px" }}
              >
                <div className="col-11 col-md-4">
                  <Label
                    className=" mt-2"
                    text={
                      <>
                        {translate("From Date")} :{" "}
                        <span className="required">*</span>
                      </>
                    }
                  />
                  <CalendarIcon
                    name="fromDate"
                    setSelectedDate={(date) => {
                      setFromDate(date);
                      setFieldValue("fromDate", date);
                    }}
                    selectedDate={fromDate}
                    placeholder="DD/MM/YYYY"
                  />
                </div>
                <ErrorMessage
                  name="fromdate"
                  component="div"
                  className="text-danger"
                />
                <div className="col-11 col-md-4">
                  <Label
                    className="mt-2"
                    text={
                      <>
                        {translate("To Date")} :{" "}
                        <span className="required">*</span>
                      </>
                    }
                  />
                  <CalendarIcon
                    name="toDate"
                    autoSelectToday={true}
                    setSelectedDate={(date) => {
                      setToDate(date);
                      setFieldValue("toDate", date);
                    }}
                    selectedDate={toDate}
                    placeholder="DD/MM/YYYY"
                  />
                </div>
              </div>
              <ErrorMessage
                name="fromdate"
                component="div"
                className="text-danger"
              />
              <div className="button-group">
                <SaveButton
                  type="submit"
                  onClick={handleSubmit}
                  text={translate("Save")}
                />
              </div>
            </Form>
          )}
        </Formik>

        {submitted ? (
          formattedData.length > 0 ? (
            <>
              <Table
                headers={[
                  "Select",
                  "Complaint Date",
                  "Complaint No.",
                  "Citizen's Name",
                  "Phone No.",
                  "Department",
                  "Complaint Type",
                  "Complaint Place",
                  "Complaint Status",
                ]}
                data={formattedData}
                keyMapping={{
                  Select: "Select",
                  "Complaint Date": "DAT_COMPLNT_INSDATE",
                  "Complaint No.": "VAR_COMPLNT_CMPLNO",
                  "Citizen's Name": "VAR_COMPLNT_CUSTNAME",
                  "Phone No.": "NUM_COMPLNT_CUSTCNTNO",
                  Department: "DEPTNAME",
                  "Complaint Type": "VAR_COMPLNTTYP_TYPE",
                  "Complaint Place": "cplace",
                  "Complaint Status": "VAR_COMPLNT_CURRENTSTATUS",
                  "Complaint Id": "NUM_COMPLNT_CMPLID",
                }}
              />
            </>
          ) : (
            <p>No Records Found.</p>
          )
        ) : null}
      </div>
    </div>
  );
};
export default FrmComplaintAuthorizationList;
