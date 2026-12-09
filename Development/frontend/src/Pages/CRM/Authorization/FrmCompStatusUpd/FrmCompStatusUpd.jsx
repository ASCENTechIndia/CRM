import React, { useEffect, useState } from "react";
import Header from "../../../../HOC/Header/Header";
import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
import Navbar from "../../../../HOC/Navbar/Navbar";
import InputField from "../../../../Components/InputField/InputField";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import { useLanguage } from "../../../../Context/LanguageProvider";
import { Formik, Form, Field, ErrorMessage } from "formik";
import Label from "../../../../Components/Label/Label";
import { ValidationSchemas } from "../../../../HOC/Validation/Validation";
import { FileText } from "lucide-react";
import TextArea from "../../../../Components/TextArea/textarea";
import CalendarIcon from "../../../../Components/Calendar/CalendarIcon";
import Table from "../../../../Components/Table/Table";
import PhotoPreview from "../../../../Components/Photopreview/PhotoPreview";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../../../Context/AuthContext";
import defaultDocImg from "../../../../../src/assets/defaultDocImg.png";
import UploadImg from "../../../../Components/uploadImg/uploadImg";
import * as Yup from "yup";
import apiService from "../../../../../apiService";
import axios from "axios";
import GetIPAddress from "../../../../utils/ipHelper";

const FrmCompStatusUpd = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const navigate = useNavigate();
  const location = useLocation();
  // const {
  //   complaintId,
  //   citizenName,
  //   complaintNo,
  //   mobno,
  //   complaint,
  //   comptype,
  //   compsubtype,
  //   department,
  //   position,
  //   assignuser,
  //   comdate
  // } = location.state || {};
  const complaintData = location.state?.complaintData;
  const { user } = useAuth();
  const ulbId = user?.ulbId;
  const depts = user?.depts;
  const deptId = user?.deptId;
  const userId = user?.userId;
  const col = user?.collcenterid;
  // console.log("depts",depts)
  const [selectedDocType, setSelectedDocType] = useState("");
  const { translate } = useLanguage();
  const [preview, setPreview] = useState(false);
  const [pdate, setDob] = useState(null);
  const [statusOptions, setStatusOptions] = useState([]);
  const [compDetails, setCompDetails] = useState({
    ADDRESS: "",
    PRABHAGID: "",
  });
  const [wardList, setWardList] = useState([]);
  const [wardName, setWardName] = useState("");
  const [imageSrc, setImageSrc] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [roleOptions, setRoleOptions] = useState([]);
  const [userOptions, setUserOptions] = useState([]);
  // const [complaintData, setComplaintData] = useState(null);
  const complaintNo = complaintData?.VAR_CMLTDET_CMPLNO;
  // useEffect(() => {
  //   const fetchComplaintDetails = async () => {
  //     try {
  //       const response = await apiService.post(
  //         `getComplaintList`,
  //         {
  //             orgId: ulbId,
  //             prabhagIds: col||"",
  //             userDepId: deptId,
  //             userCode: userId,
  //             dptConfig: depts,
  //             txtSearch: complaintNo,
  //         }
  //       );
  //       setComplaintData(response.data.data[0]);
  //       console.log("Complaint Details:", response.data.data);// Assuming the first result is needed
  //     } catch (error) {
  //       console.error("Error fetching complaint details:", error);
  //     }
  //   };

  //   fetchComplaintDetails();
  // }, [ulbId, col, deptId, userId, depts, complaintNo]);
  console.log(complaintData);
  useEffect(() => {
    // 1️⃣ Fetch service statuses
    axios
      .get(`${API_BASE_URL}/getServiceStatuses?ulbId=${ulbId}`)
      .then((res) => {
        const options = res.data.map((item) => ({
          label: item.VAR_SERVICSTS_NAME,
          value: item.VAR_SERVICSTS_CODE,
        }));
        setStatusOptions(options);
      })
      .catch((err) => console.error("Error fetching service statuses:", err));

    // 2️⃣ Fetch complaint details
    axios
      .get(`${API_BASE_URL}/getComplaintDetails`, {
        params: { CompNo: complaintNo, OrgId: ulbId },
      })
      .then((res) => {
        if (res.data.length > 0) setCompDetails(res.data[0]);
      })
      .catch((err) => console.error("Error fetching complaint details:", err));

    // 3️⃣ Fetch ward list
    axios
      .get(`${API_BASE_URL}/getWardList`, { params: { ulbId } })
      .then((res) => setWardList(res.data))
      .catch((err) => console.error("Error fetching ward list:", err));
  }, [complaintNo, ulbId]);

  useEffect(() => {
    if (!ulbId) return;

    const fetchDepartments = async () => {
      try {
        const res = await apiService.post(`getDepartments`, {
          orgId: ulbId,
          dptConfig: depts && depts.trim() !== null ? depts : deptId,
        });

        if (res.data.success) {
          const options = res.data.data.map((item) => ({
            label: item.DEPTNAME,
            value: item.DEPTID,
          }));
          setDepartmentOptions(options);
        }
      } catch (error) {
        console.error("Error fetching departments:", error);
      }
    };

    fetchDepartments();
  }, [ulbId, depts]);
  const handleDeptChange = async (deptId, setFieldValue) => {
    setFieldValue("dept", deptId);
    setFieldValue("role", "");
    setFieldValue("assignUser", "");

    try {
      const res = await apiService.post("getRoles", {
        orgId: ulbId,
        ...(depts && depts.trim() !== "" ? { dptConfig: depts } : {}),
        deptId,
      });

      if (res.data.success) {
        const roles = res.data.data.map((r) => ({
          label: r.DESIG_ENAME,
          value: r.DESIG_ID,
        }));
        setRoleOptions(roles);
        setUserOptions([]); // reset users
      }
    } catch (err) {
      console.error("Error fetching roles:", err);
    }
  };
  const handleRoleChange = async (roleId, values, setFieldValue) => {
    setFieldValue("role", roleId);
    setFieldValue("assignUser", "");

    try {
      const res = await apiService.post("getAssignUsers", {
        orgId: ulbId,
        ...(depts && depts.trim() !== "" ? { dptConfig: depts } : {}),
        deptId: values.dept,
        desigId: roleId,
      });

      if (res.data.success) {
        const users = res.data.data.map((u) => ({
          label: u.VAR_USER_USERNAME,
          value: u.NUM_USER_USERID,
        }));
        setUserOptions(users);
      }
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };
  useEffect(() => {
    if (wardList.length > 0 && compDetails?.PRABHAGID) {
      const matchedWard = wardList.find(
        (ward) => ward.NUM_WARD_ID === compDetails.PRABHAGID,
      );
      if (matchedWard) setWardName(matchedWard.VAR_WARD_NAME);
    }
  }, [wardList, compDetails]);

  useEffect(() => {
    if (complaintNo) {
      axios
        .get(`${API_BASE_URL}/getComplaintImage_t`, {
          params: {
            CompNo: complaintNo,
            OrgId: ulbId,
          },
        })
        .then((res) => {
          const data = res.data;

          if (data.image) {
            // Ensure base64 prefix
            const cleanImage = data.image.startsWith("data:image")
              ? data.image
              : `data:image/jpeg;base64,${data.image}`;
            setImageSrc(cleanImage);
          } else {
            setImageSrc(null);
          }
        })
        .catch((err) => {
          console.error("Error fetching image:", err);
          setImageSrc(null);
        });
    } else {
      setImageSrc(null);
    }
  }, [complaintNo, ulbId]);

  const handleUpload = async () => {
    if (!uploadedFile || !complaintNo) {
      alert("Please select a file and ensure complaint ID is provided.");
      return;
    }

    try {
      setLoading(true);

      // Convert file to base64
      const toBase64 = (file) =>
        new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = () => resolve(reader.result);
          reader.onerror = (error) => reject(error);
        });

      const base64String = await toBase64(uploadedFile);

      // Extract MIME type and extension
      const mimeMatch = base64String.match(/^data:(.*);base64,/);
      const doctype = mimeMatch?.[1] || "application/octet-stream";
      const docextension = uploadedFile.name.split(".").pop();

      // ✅ API 1: updateComplaintDoc
      // const response1 = await apiService.post(`updateComplaintDoc`, {
      //   compId: complaintNo,
      //   doctype,
      //   docextension,
      //   base64Data: base64String,
      // });
      const formData = new FormData();
      formData.append("compId", complaintNo);
      formData.append("doctype", doctype);
      formData.append("docextension", docextension);
      formData.append("file", uploadedFile); // this should be a File object (from input[type="file"])

      const response1 = await apiService.post(`updateComplaintDoc`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      // ✅ API 2: updateComplaintStatusImage
      // const response2 = await apiService.post(`updateComplaintStatusImage`, {
      //   compNo: complaintNo,
      //   userid: complaintData.NUM_COMPLNT_AUTHORIZEUSRID, // you can get this dynamically if needed
      //   base64Image: base64String,
      // });
      const formData1 = new FormData();
      formData1.append("compNo", complaintNo);
      formData1.append("userid", complaintData.NUM_COMPLNT_AUTHORIZEUSRID); // same as before
      formData1.append("file", uploadedFile); // 'file' should be the actual File object (e.g., from input or blob)

      const response2 = await apiService.post(
        "updateComplaintStatusImage",
        formData1,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      // alert("Upload successful to both systems.");
      console.log("Response 1:", response1.data);
      console.log("Response 2:", response2.data);
    } catch (err) {
      console.error("Upload error:", err);
      alert("Upload failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/getComplaintPdf`, {
        params: {
          ComplaintNo: complaintNo,
          OrgId: ulbId,
        },
      });

      if (response.data.success && response.data.pdfBase64) {
        const base64String = response.data.pdfBase64.includes(",")
          ? response.data.pdfBase64.split(",")[1]
          : response.data.pdfBase64;
        const byteCharacters = atob(base64String);
        const byteNumbers = new Array(byteCharacters.length);

        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }

        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: "application/pdf" });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${complaintNo}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } else {
        console.error("PDF data not found.");
      }
    } catch (error) {
      console.error("Error downloading PDF:", error);
    }
  };
  function formatToDDMMYYYY(dateString) {
    if (!dateString) return "";
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  const dynamicValidationSchema = Yup.lazy((values) => {
    if (values?.cstatus === "CL") {
      return ValidationSchemas(translate).compstatusUpd;
    } else if (values?.cstatus === "RU") {
      return ValidationSchemas(translate).compstatusReassign; // 👈 create this
    } else {
      return ValidationSchemas(translate).compstatusUpd2;
    }
  });
  return (
    <div>
      <Header />
      <Navbar />
      <div className="form-container">
        <HeaderLabel
          className="headerlabel"
          text={translate("तक्रारची स्थिती")}
        />
        <hr />
        <Formik
          initialValues={{
            pdate: "",
            remark: "",
            cstatus: "",
            //  psize: "",
            dtype: "",
            dept: "",
            level: "",
            assignUser: "",
          }}
          validationSchema={dynamicValidationSchema}
          // validate={(values) => {
          //               console.log("🟡 Current Form Values (Validation Triggered):", values);
          //               return {}; // Return nothing; validationSchema still handles errors
          //             }}
          validateOnBlur={false}
          validateOnChange={false}
          onSubmit={async (values, { setSubmitting, resetForm }) => {
            console.log("Started", values);

            try {
              setSubmitting(true);

              if (!complaintData) {
                alert(
                  "Complaint data is missing. Please reload or select a complaint again.",
                );
                setSubmitting(false);
                return;
              }
              const ip = await GetIPAddress();
              const formatDate = (dateStr) => {
                const date = new Date(dateStr);
                const day = String(date.getDate()).padStart(2, "0");
                const month = date.toLocaleString("en-us", { month: "short" });
                const year = date.getFullYear();
                if (year === 1900) return `01-Jan-0001`;
                return `${day}-${month}-${year}`;
              };
              let statusToSend = values.cstatus;
              if (statusToSend === "PD") {
                statusToSend = "WA";
              }
              const payload = {
                in_UserId: userId,
                in_ID: complaintData.NUM_CMLTDET_ID,
                in_CmplNo: complaintNo,
                in_deptid: complaintData.NUM_CMLTDET_DEPTID,
                in_desgid: complaintData.NUM_CMLTDET_DESGID,
                in_assgnuserid: complaintData.NUM_CMLTDET_ASSGNUSERID,
                in_cmpltypid: complaintData.NUM_CMLTDET_CMPLTYPID,
                in_cmplsubtypid: complaintData.NUM_CMLTDET_CMPLSUBTYPID,
                in_srvclasgDt: formatDate(complaintData.DAT_CMLTDET_SRVCLASGDT),
                in_srvclatdDt: formatDate(complaintData.DAT_CMLTDET_SRVCLATDDT),
                in_remark: values.remark,
                in_srvclstatu: complaintData.VAR_CMLTDET_SRVCLSTATU,
                in_actiontypeid: null,
                in_escamatrixid: null,
                in_AuthId: complaintData.NUM_COMPLNT_AUTHORIZEUSRID,
                in_Status: statusToSend,
                in_Mode: 2,
                in_CorpId: ulbId,
                in_PotholeSize: values.psize || 0,
                in_PrabhagId:
                  col === "null" || col === null ? null : Number(col),
                in_ipaddr: ip,
                in_source: complaintData.VAR_COMPLNT_COMPLAINTENTRYTYPE,
                in_CRMTyep: complaintData.VAR_CMLTDET_CRMTYPE,
              };

              if (values.cstatus === "RU") {
                payload.in_assgnuserid = values.assignUser;
                payload.in_srvclstatu = "AU";
                payload.in_Status = "AU";
                payload.in_Mode = 4;
              }

              console.log("payload", payload);

              const response = await apiService.post(
                `aomcm_complaintdet_ins`,
                payload,
              );

              if (response.data.OUT_ERRORCODE === -100) {
                alert(response.data.OUT_ERRORMSG);
                resetForm();
                navigate("/Transactions/FrmCompStatusList");
              } else {
                alert("Error: " + response.data.OUT_ERRORMSG);
              }
            } catch (error) {
              console.error("API Error:", error);
              alert("Something went wrong while saving.");
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ setFieldValue, values }) => (
            <Form className="main-form container-fluid">
              <div className="col">
                <h4> {<>{translate("Complaint Details")} </>} </h4>
              </div>
              <div className="row g-4 mt-2">
                {/* Complaint No. | Customer's Name | Photo */}
                <div className="col-12 col-md-4">
                  <div
                    className="mb-4 pt"
                    style={{ wordWrap: "break-word", whiteSpace: "normal" }}
                  >
                    <p>{`${translate("Complaint No.")} : ${complaintNo}`}</p>
                  </div>

                  <div
                    className="mb-4 pt"
                    style={{ wordWrap: "break-word", whiteSpace: "normal" }}
                  >
                    <p>{`${translate("Phone No.")} : ${complaintData.NUM_COMPLNT_CUSTCNTNO}`}</p>
                  </div>

                  <div
                    className="mb-4 pt"
                    style={{ wordWrap: "break-word", whiteSpace: "normal" }}
                  >
                    <p>{`${translate("Description")} : ${complaintData.VAR_COMPLNT_COMPLAINT}`}</p>
                  </div>

                  <div
                    className="mb-4 pt"
                    style={{ wordWrap: "break-word", whiteSpace: "normal" }}
                  >
                    <p>{`${translate("Complaint Type")} : ${complaintData.VAR_COMPLNTTYP_TYPE}`}</p>
                  </div>

                  <div
                    className="mb-4 pt"
                    style={{ wordWrap: "break-word", whiteSpace: "normal" }}
                  >
                    <p>{`${translate("Department")} : ${complaintData.DEPTNAME}`}</p>
                  </div>

                  <div
                    className="mb-4 pt"
                    style={{ wordWrap: "break-word", whiteSpace: "normal" }}
                  >
                    <p>{`${translate("Position")} : ${complaintData.DESIG_ENAME}`}</p>
                  </div>
                </div>

                <div className="col-12 col-md-4">
                  <div
                    className="mb-4 pt"
                    style={{ wordWrap: "break-word", whiteSpace: "normal" }}
                  >
                    <p>{`${translate("Name")} : ${complaintData.VAR_COMPLNT_CUSTNAME}`}</p>
                  </div>

                  <div
                    className="mb-4 pt"
                    style={{ wordWrap: "break-word", whiteSpace: "normal" }}
                  >
                    <p>{`${translate("Assigned User")} : ${complaintData.NUM_CMLTDET_ASSGNUSERID}`}</p>
                  </div>

                  <div
                    className="mb-4 pt"
                    style={{ wordWrap: "break-word", whiteSpace: "normal" }}
                  >
                    <p>{`${translate("Assigned Date")} : ${formatToDDMMYYYY(complaintData.DAT_COMPLNT_INSDATE)}`}</p>
                  </div>

                  <div
                    className="mb-4 pt"
                    style={{ wordWrap: "break-word", whiteSpace: "normal" }}
                  >
                    <p>{`${translate("SubType")} : ${complaintData.VAR_COMPLSUBTYPE_SUBTUPE}`}</p>
                  </div>

                  <div
                    className="mb-4 pt"
                    style={{ wordWrap: "break-word", whiteSpace: "normal" }}
                  >
                    <p>{`${translate("Address")} : ${compDetails.ADDRESS}`}</p>
                  </div>

                  <div
                    className="mb-4 pt"
                    style={{ wordWrap: "break-word", whiteSpace: "normal" }}
                  >
                    <p>{`${translate("Ward")} : ${wardName || "Loading..."}`}</p>
                  </div>
                </div>

                <div className="col-12 col-md-3 d-flex flex-column align-items-center mt-0">
                  <PhotoPreview image={imageSrc} />
                  <div className="mt-3">
                    <a href="javascript:void(0)" onClick={handleDownloadPDF}>
                      Preview
                    </a>
                  </div>{" "}
                </div>
              </div>

              {/* Reason for Rejection Section */}
              <div className="mt-4">
                <div className="row mb-2">
                  <div className="col mt-4 mb-3">
                    <h4>{translate("Complaint Action :")}</h4>
                  </div>
                </div>
                <div className="row g-5">
                  <div className="col-12 col-md-5">
                    <div className="mb-3 ">
                      <Label
                        text={
                          <>
                            {translate("Present Date")} :{" "}
                            <span className="required">*</span>{" "}
                          </>
                        }
                      />
                      <CalendarIcon
                        autoSelectToday={true}
                        name="pdate"
                        setSelectedDate={(date) => {
                          setDob(date);
                          setFieldValue("pdate", date);
                        }}
                        selectedDate={pdate}
                        placeholder="DD/MM/YYYY"
                      />
                      <ErrorMessage
                        name="pdate"
                        component="div"
                        className="text-danger mt-4"
                      />
                    </div>
                    <div className="mb-3">
                      <Label
                        text={
                          <>
                            {translate("Remark")} :{" "}
                            <span className="required">*</span>
                          </>
                        }
                      />
                      <Field name="remark" component={TextArea} />
                      <ErrorMessage
                        name="remark"
                        component="div"
                        className="text-danger"
                      />
                    </div>
                    <div className="mb-3">
                      <Label
                        text={
                          <>
                            {translate("Complaint Status")} :{" "}
                            <span className="required">*</span>
                          </>
                        }
                      />
                      <Field
                        name="cstatus"
                        type="dropdown"
                        component={InputField}
                        options={statusOptions}
                      />
                      <ErrorMessage
                        name="cstatus"
                        component="div"
                        className="text-danger"
                      />
                    </div>
                  </div>
                  {values.cstatus === "CL" && (
                    <div className="col-12 col-md-6 offset-md-1">
                      {/* <div className="mb-3">
        <Label text={`${translate("Pothole Size")} :`} />
        <Field name="psize"  component={InputField} />
        <ErrorMessage name="psize" component="div" className="text-danger" />
      </div> */}
                      <div className="mb-5">
                        <Label text={`${translate("Document Type")} :`} />
                        <Field
                          name="dtype"
                          type="dropdown"
                          component={InputField}
                          options={[
                            { label: "PDF", value: "pdf" },
                            { label: "Image", value: "image" },
                          ]}
                          onChange={(e) => {
                            const value = e.target.value;
                            setSelectedDocType(value);
                            setFieldValue("dtype", value); // <-- important to update Formik too
                          }}
                        />
                        {/* <ErrorMessage name="dtype" component="div" className="text-danger" /> */}
                      </div>
                      <div className="d-flex flex-column align-items-center">
                        <div className="d-flex align-items-center justify-content-center">
                          <div className="text-center">
                            <Label text={`${translate("Upload Document")} :`} />
                            <UploadImg
                              disabled={loading}
                              icon={FileText}
                              name="images"
                              accept={
                                selectedDocType === "pdf"
                                  ? "application/pdf"
                                  : selectedDocType === "image"
                                    ? "image/*"
                                    : ""
                              }
                              buttonLabel="Choose File"
                              onFileUpload={(file) => setUploadedFile(file)}
                              defaultDocumentImage={defaultDocImg}
                            />
                          </div>

                          <div className="text-center mt-5">
                            <button
                              className="btn btn-primary py-1 btn-sm"
                              onClick={handleUpload}
                              disabled={loading}
                            >
                              {loading ? "Uploading..." : "Upload"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  {values.cstatus === "RU" && (
                    <div className="col-12 col-md-6 offset-md-1">
                      <div className="mb-3">
                        <Label
                          text={
                            <>
                              {translate("Department")} :{" "}
                              <span className="required">*</span>
                            </>
                          }
                        />
                        <Field
                          name="dept"
                          component={InputField}
                          type="dropdown"
                          options={departmentOptions}
                          onChange={(e) =>
                            handleDeptChange(e.target.value, setFieldValue)
                          }
                        />
                        <ErrorMessage
                          name="dept"
                          component="div"
                          className="text-danger"
                        />
                      </div>

                      <div className="mb-3">
                        <Label
                          text={
                            <>
                              {translate("Level")} :{" "}
                              <span className="required">*</span>
                            </>
                          }
                        />
                        <Field
                          name="level"
                          component={InputField}
                          type="dropdown"
                          options={roleOptions}
                          // disabled={!values.dept} // 👈 not important
                          onChange={(e) =>
                            handleRoleChange(
                              e.target.value,
                              values,
                              setFieldValue,
                            )
                          }
                        />
                        <ErrorMessage
                          name="level"
                          component="div"
                          className="text-danger"
                        />
                      </div>

                      <div className="mb-3">
                        <Label
                          text={
                            <>
                              {translate("Assign To User")} :{" "}
                              <span className="required">*</span>
                            </>
                          }
                        />
                        <Field
                          name="assignUser"
                          component={InputField}
                          type="dropdown"
                          options={userOptions}
                          // disabled={!values.role} // 👈 not important
                        />
                        <ErrorMessage
                          name="assignUser"
                          component="div"
                          className="text-danger"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
              {/* Buttons */}
              <div className="button-group">
                <SaveButton type="submit" text={translate("Save")} />
                <SaveButton
                  text={translate("Cancel")}
                  onClick={() => {
                    navigate("/Transactions/FrmCompStatusList"); // Replace `/` with the first page route if different
                  }}
                />
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default FrmCompStatusUpd;
