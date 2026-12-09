import React, { useState, useEffect } from "react";
import Header from "../../../../HOC/Header/Header";
import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
import Navbar from "../../../../HOC/Navbar/Navbar";
import InputField from "../../../../Components/InputField/InputField";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import { useLanguage } from "../../../../Context/LanguageProvider";
import { Formik, Form, Field, ErrorMessage } from "formik";
import Label from "../../../../Components/Label/Label";
import { ValidationSchemas } from "../../../../HOC/Validation/Validation";
import FileUpload from "../../../../Components/FileUpload/FileUpload";
import TextArea from "../../../../Components/TextArea/textarea";
import Captcha from "../../../../HOC/Captcha/Captcha";
import Table from "../../../../Components/Table/Table";
import { useAuth } from "../../../../Context/AuthContext";
import apiService from "../../../../../apiService";
import UploadImg from "../../../../Components/uploadImg/uploadImg";
import { FileText } from "lucide-react";
import defaultDocImg from "../../../../../src/assets/defaultDocImg.png";
import { inputHandlers } from "../../../../HOC/Validation/InputValidations";
import axios from "axios";
import GetIPAddress from "../../../../utils/ipHelper";
import config from "../../../../utils/config";

const FrmComEntryCom = () => {
  const [selectedDepartmentId1, setSelectedDepartmentId1] = useState("");
  const { translate } = useLanguage();
  const [captchaValid, setCaptchaValid] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [isChecked, setIsChecked] = useState(false);
  const { user } = useAuth();
  const userId = user?.userId;
  const ulbId = user?.ulbId;
  const deptId = user?.deptId;
  const depts = user?.depts;
  const [wards, setWards] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [departments2, setDepartments2] = useState([]);
  const [complaintTypes, setComplaintTypes] = useState([]);
  const [subtypes, setSubtypes] = useState([]);
  const [selectedComplaintId, setSelectedComplaintId] = useState([]);
  const [sources, setSources] = useState([]);
  const [showMunicipalCorporationField, setShowMunicipalCorporationField] =
    useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const ulbId = urlParams.get("ulbId");

    if (ulbId && isEncrypted(ulbId)) {
      setShowMunicipalCorporationField(true);
    } else {
      setShowMunicipalCorporationField(false);
    }
  }, []);

  const isEncrypted = (ulbId) => {
    return ulbId && ulbId.length > 10;
  };

 useEffect(() => {
  const fetchData = async () => {
    try {
   const wardsRes = await axios.get(`${API_BASE_URL}/getActiveWardsfort`, {
  params: { OrgId: ulbId }
});
      const mappedWards = wardsRes.data.map((item) => ({
        label: item.VAR_WARD_NAME,
        value: item.NUM_WARD_ID,
      }));
      setWards(mappedWards);

    const departmentsRes = await axios.get(
  `${API_BASE_URL}/getDepartmentsWithComplaintTypes`,
  {
    params: { OrgId: ulbId, dptConfig: depts }
  }
);
      const mappedDepartments = departmentsRes.data.map((item) => ({
        label: item.DEPTNAME,
        value: item.DEPTID,
      }));
      setDepartments(mappedDepartments);

    const departments2Res = await axios.get(
  `${API_BASE_URL}/getDepartmentsWithComplaintSubtypes`,
  {
    params: { OrgId: ulbId, dptConfig: depts }
  }
);

      const mappedDepartments2 = departments2Res.data.map((item) => ({
        label: item.DEPTNAME,
        value: item.DEPTID,
      }));
      setDepartments2(mappedDepartments2);

      const sourcesRes = await axios.get(`${API_BASE_URL}/getSourceMasters`);
      const mappedSources = sourcesRes.data.map((item) => ({
        label: item.VAR_SOURCEMST_SOURCE,
        value: item.VAR_SOURCEMST_CODE,
      }));
      setSources(mappedSources);

    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  fetchData();
}, [ulbId]);

  const fetchComplaintTypes = async (departmentId) => {
    try {
     const response = await axios.get(
  `${API_BASE_URL}/getComplaintTypesfortran`,
  {
    params: { OrgId: ulbId, DepartmentId: departmentId }
  }
);
      const mappedComplaintTypes = response.data.map((type) => ({
        label: type.VAR_COMPLNTTYP_TYPE,
        value: type.NUM_COMPLNTTYP_ID,
      }));
      setComplaintTypes(mappedComplaintTypes);
    } catch (error) {
      console.error("Error fetching complaint types:", error);
    }
  };

  const fetchSubtypes = async (complaintTypeId) => {
    try {
      const response = await axios.get(
  `${API_BASE_URL}/getComplaintSubTypesfortrans`,
  {
    params: { OrgId: ulbId, ComplaintTypeId: complaintTypeId }
  }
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
    if (selectedDepartmentId1) {
      fetchComplaintTypes(selectedDepartmentId1);
    }
  }, [selectedDepartmentId1, ulbId]);

  const handleDepartmentChange = (e) => {
    const { value } = e.target;
    setSelectedDepartmentId1(value);
  };
  const handleComplainttypeChange = (e) => {
    const { value } = e.target;
    setSelectedComplaintId(value);
  };
  useEffect(() => {
    if (selectedComplaintId) {
      fetchSubtypes(selectedComplaintId);
    }
  });
  const today = new Date();
  const formattedDate = today
    .toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
    .replace(/ /g, "-");

  return (
    <div>
      <Header />
      <Navbar />
      <div className="form-container">
        <HeaderLabel
          className="headerlabel"
          text={translate("तक्रार नोंदणी")}
        />
        <hr />
        <Formik
          initialValues={{
            department: "",
            ctype: "",
            stype: "",
            ward: "",
            cname: "",
            email:"",
            mobileno:"",
            address: "",
            complaint: "",
            source: "",
            department2:[],
            landmark:"",
            photo:"",
            pdf: null,
          }}
          validationSchema={ValidationSchemas(translate).compentrycom}
          onSubmit={async (values, { resetForm }) => {
            try {
              const ip = await GetIPAddress();
              const payload = {
                in_UserId: userId,
                in_CompltMasID: 1,
                in_ComplNo: "no",
                in_CmpltID: 1,
                in_DeptID: values.department,
                in_AuthorizeUserId: 0,
                in_ComplTypeid: values.ctype,
                in_ComplSubTyp: values.stype,
                in_CustomeNM: values.cname,
                in_CustCntNo: values.mobileno,
                in_Complaint: values.complaint,
                in_CurrentStst: "PA",
                in_cmplRegDate: formattedDate,
                in_CmplRefId: 0,
                in_ComEntryType: "W",
                in_SmsCmplID: 0,
                in_Mode: 1,
                in_Address: values.address,
                in_ComplaintSource: values.source,
                in_Email: values.email,
                in_landmark: values.landmark,
                in_longitude: null,
                in_latitude: null,
                in_prabhagid: values.ward,
                in_complPlace: "OFFSITE",
                in_sourcid: "C",
                In_orgid: Number(ulbId),
                in_ipaddr: ip,
                in_source: config.source,
                in_propno: null,
                in_citizntype: 0,
                in_pincode: 0,
                in_deptstr: values.department2?.join("#") || "",
              };

              console.log("Payload for complaint:", payload);

              // Send the complaint data
              const response = await apiService.post(
                `aomcm_complaintmascom_ins`,
                payload
              );
              console.log("res",response);
              if (response.data?.OUT_ERRORMSG === "-100") {
                const out_uniqueId = response.data.out_uniqueId; // ✅ Define it here
                alert(out_uniqueId); // Show message to user

                const match = out_uniqueId.match(/CMP\d+/);
                const complaintId = match ? match[0] : null;

                // Check if there's a valid complaintId and an image to upload
                if (complaintId && uploadedFile instanceof File) {
                  try {
                    // Convert image to Base64
                    const base64Image =
                      uploadedFile &&
                      (await new Promise((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          resolve(reader.result.split(",")[1]); // Only the Base64 string
                        };
                        reader.onerror = reject;
                        reader.readAsDataURL(uploadedFile);
                      }));

                    console.log("Base64 Image:", base64Image); // Log to check

                    // Now send the image
                  const formData = new FormData();
formData.append("compId", complaintId);
formData.append("imageFile", uploadedFile); // 'file' is the File object from an <input type="file">

const imageUploadRes = await apiService.post(
  `updateComplaintImage`,
  formData,
  {
    headers: {
      "Content-Type": "multipart/form-data",
      // Include token if required:
      // Authorization: `Bearer ${token}`,
    },
  }
);
                    console.log("Image upload response:", imageUploadRes.data);
                    // alert(imageUploadRes.data.message); // Show success message
                     setUploadedFile(null);
                  } catch (imageErr) {
                    console.error("Image upload failed", imageErr);
                    // alert("Complaint registered but image upload failed.");
                  }
                }

                if (complaintId && values.pdf instanceof File) {
                  // Updated field name
                  try {
                    const base64PDF = await new Promise((resolve, reject) => {
                      const reader = new FileReader();
                      reader.onloadend = () =>
                        resolve(reader.result.split(",")[1]);
                      reader.onerror = reject;
                      reader.readAsDataURL(values.pdf); // Updated here too
                    });

             const formData = new FormData();
formData.append('compId', complaintId);
// formData.append('doctype', docType);       // optional: the type of document
// formData.append('docextension', extension); // optional: file extension
formData.append('docFile', values.pdf);          // actual File object from input

const pdfUploadRes = await apiService.post(
  `updateComplaintDoc`,
  formData,
  {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  }
);

                    console.log("PDF upload response:", pdfUploadRes.data);
                    // alert(pdfUploadRes.data.message);
                      setFieldValue("pdf", null);
                  } catch (pdfErr) {
                    console.error("PDF upload failed", pdfErr);
                    // alert("Complaint registered but PDF upload failed.");
                  }
                }
                resetForm();
              }
            } catch (error) {
              console.error("Submission failed:", error);
              alert("Server error occurred.");
            }
          }}
        >
          {({ values, handleSubmit, setFieldValue, errors, touched }) => (
            <Form onSubmit={handleSubmit}>
              <div className="row"></div>
              <div className="row">
                <div className="col">
                  <Label
                    text={
                      <>
                        {" "}
                        {translate("Department")} :{" "}
                        <span className="required">*</span>
                      </>
                    }
                  />
                  <Field
                    name="department"
                    type="dropdown"
                    options={departments}
                    component={InputField}
                    onChange={handleDepartmentChange}
                  />
                  <ErrorMessage
                    name="department"
                    component="div"
                    className="text-danger"
                  />
                </div>
                <div className="col">
                  <Label
                    text={
                      <>
                        {" "}
                        {translate("Complaint Type")} :
                        <span className="required"> *</span>
                      </>
                    }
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
                <div className="col">
                  <Label
                    text={
                      <>
                        {translate("Complaint Sub Type ")} :{" "}
                        <span className="required">*</span>
                      </>
                    }
                  />
                  <Field
                    name="stype"
                    component={InputField}
                    type="dropdown"
                    options={subtypes}
                  />
                  <ErrorMessage
                    name="stype"
                    component="div"
                    className="text-danger"
                  />
                </div>
              </div>
              <div className="row">
                <div className="col">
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
                    options={wards}
                    component={InputField}
                  />
                  <ErrorMessage
                    name="ward"
                    component="div"
                    className="text-danger"
                  />
                </div>
                <div className="col">
                  <Label
                    text={
                      <>
                        {translate("Citizen's Name")} :{" "}
                        <span className="required">*</span>
                      </>
                    }
                  />
                  <Field name="cname" component={InputField} />
                  <ErrorMessage
                    name="cname"
                    component="div"
                    className="text-danger"
                  />
                </div>
                <div className="col">
                  <Label text={<>{translate("Email")} :<span className="required">*</span> </>} />
                  <Field name="email" component={InputField} />
                  <ErrorMessage
                    name="email"
                    component="div"
                    className="text-danger"
                  />
                </div>
              </div>
              <div className="row">
                <div className="col">
                  <Label text={<>{translate("Mobile No.")} :<span className="required">*</span> </>} />
                  <Field name="mobileno" component={InputField} restrictInput={inputHandlers.phone}/>
                  <ErrorMessage
                    name="mobileno"
                    component="div"
                    className="text-danger"
                  />
                </div>
                <div className="col">
                  <Label
                    text={
                      <>
                        {translate("Address")} :{" "}
                        <span className="required">*</span>
                      </>
                    }
                  />
                  <Field
                    name="address"
                    component={TextArea}
                    placeholder="XYZ, Vasai"
                  />
                  <ErrorMessage
                    name="address"
                    component="div"
                    className="text-danger"
                  />
                </div>
                <div className="col">
                  <Label
                    text={
                      <>
                        {" "}
                        {translate("Complaint")} :{" "}
                        <span className="required">*</span>
                      </>
                    }
                  />
                  <Field
                    name="complaint"
                    component={TextArea}
                    placeholder="Enter here"
                  />
                  <ErrorMessage
                    name="complaint"
                    component="div"
                    className="text-danger"
                  />
                </div>
              </div>
              <div className="row">
                <div className="col">
                  <Label
                    text={
                      <>
                        {" "}
                        {translate("Source")} :{" "}
                        <span className="required">*</span>
                      </>
                    }
                  />
                  <Field
                    name="source"
                    type="dropdown"
                    options={sources}
                    component={InputField}
                  />
                  <ErrorMessage
                    name="source"
                    component="div"
                    className="text-danger"
                  />
                </div>
                <div className="col">
                  <Label
                    text={
                      <>
                        {" "}
                        {translate("Department")} :{" "}
                        <span className="required">*</span>
                      </>
                    }
                  />
                  <Field
                    name="department2"
                    type="multi-dropdown"
                    options={departments2}
                    component={InputField}
                    // onChange={handleDepartmentChange}
                  />
                  <ErrorMessage
                    name="department2"
                    component="div"
                    className="text-danger"
                  />
                </div>
                <div className="col">
                  <Label text={<>{translate("Landmark")} :<span className="required">*</span> </>} />
                  <Field name="landmark" component={InputField} />
                  <ErrorMessage
                    name="landmark"
                    component="div"
                    className="text-danger"
                  />
                </div>
              </div>{" "}
              <div className="row">
                <div className="col-md-4">
                  <Label
                    className="img-label"
                    text={<>{translate("Add Photo")} : </>}
                  />
                  <UploadImg
                    disabled={false}
                    icon={FileText}
                    name="photo"
                    buttonLabel="Choose File"
                    onFileUpload={(file) => setUploadedFile(file)}
                    defaultDocumentImage={defaultDocImg} // 🧷 default image for PDF
                  />{" "}
                  <ErrorMessage
                    name="photo"
                    component="div"
                    className="text-danger"
                  />
                </div>{" "}
                <div className="col-md-4">
                  <Label
                    text={
                      <>
                        {translate("PDF")} : <span className="required">*</span>
                      </>
                    }
                  />
                  <FileUpload
                    name="pdf" 
                    onFileUpload={(file) => {
                      console.log("Uploading PDF file:", file);
                      setFieldValue("pdf", file); // Updated here too
                    }}
                    multiple={false}
                    onDelete={() => setFieldValue("pdf", null)} // Updated here too
                  />
                  {/* <ErrorMessage
                    name="pdf"
                    component="div"
                    className="text-danger"
                  /> */}
                </div>
              </div>
              <div className="button-group">
                <SaveButton type="submit" text={translate("Submit")} />
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default FrmComEntryCom;
