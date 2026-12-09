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
import axios from "axios";
import UploadImg from "../../../../Components/uploadImg/uploadImg";
import { FileText } from "lucide-react";
import defaultDocImg from "../../../../../src/assets/defaultDocImg.png";
import { Link } from "react-router-dom";
import { inputHandlers } from "../../../../HOC/Validation/InputValidations";
import { useLoader } from "../../../../Context/LoaderContext";
import { decrypt } from "../../../../utils/encryption";
import GetIPAddress from "../../../../utils/ipHelper";
import config from "../../../../utils/config";

const FrmComplaintEntry = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const [selectedDepartmentId, setSelectedDepartmentId] = useState("");
  const { translate } = useLanguage();
  const [uploadedFile, setUploadedFile] = useState(null);
  const [captchaValid, setCaptchaValid] = useState(false);
        const { setLoading } = useLoader();
 const [selectedMultiImage, setSelectedMultiImage] = useState(null);
const [captchaKey, setCaptchaKey] = useState(0);
const [uploadPdfKey, setUploadPdfKey] = useState(0);
const [uploadPhotoKey, setUploadPhotoKey] = useState(0);
const [uploadMultiImgKey, setUploadMultiImgKey] = useState(0);
const [documents, setDocuments] = useState([]);
  const [isChecked, setIsChecked] = useState(false);
  const { user } = useAuth();
  const userId = user?.userId;
  // const ulbId = user?.ulbId;
  const [wards, setWards] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [complaintTypes, setComplaintTypes] = useState([]);
  const [subtypes, setSubtypes] = useState([]);
  const [selectedComplaintId, setSelectedComplaintId] = useState([]);
  const [sources, setSources] = useState([]);
  const [showMunicipalCorporationField, setShowMunicipalCorporationField] =
    useState(false);
  const [corporations, setCorporations] = useState([]);
const [mnameValue, setMnameValue] = React.useState("");
  const [mnameDisabled, setMnameDisabled] = React.useState(false);

  async function compressPdf(file) {
    const existingPdfBytes = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(existingPdfBytes);

    // Perform compression or optimizations on PDF content (e.g., reducing font size, image optimization)
    const pages = pdfDoc.getPages();
    pages.forEach((page) => {
      page.setFontSize(10); // Example of reducing font size for compression
    });

    const pdfBytes = await pdfDoc.save();
    return Buffer.from(pdfBytes).toString("base64");
  }

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const ulbId = urlParams.get("ulbId");

    if (mnameValue && isEncrypted(mnameValue)) {
      setShowMunicipalCorporationField(true);
    } else {
      setShowMunicipalCorporationField(false);
    }
  }, []);

  const isEncrypted = (mnameValue) => {
    return mnameValue && mnameValue.length > 10;
  };
  const fetchCorporations = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/getCorporations`);
      const data = await res.json();

      const mappedCorporations = data.map((item) => ({
        label: item.CORPORATIONNAME,
        value: item.CORPORATIONID,
      }));
      console.log("fetchCorporations -> mapped:", mappedCorporations);
      return mappedCorporations;
    } catch (error) {
      console.error("Error fetching corporations:", error);
      return []; // return empty array on failure
    }
  };

  useEffect(() => {
    fetch(`${API_BASE_URL}/fetchWardsByUlbId?ulbId=${mnameValue}`)
      .then((res) => res.json())
      .then((data) => {
        const mappedWards = data.map((item) => ({
          label: item.VAR_WARD_NAME,
          value: item.NUM_WARD_ID,
        }));
        setWards(mappedWards);
      })
      .catch((err) => {
        console.error("Error fetching wards:", err);
      });

   fetch(`${API_BASE_URL}/fetchDepartmentsByUlbId?ulbId=${mnameValue}`)
  .then((res) => res.json())
  .then((data) => {
    console.log("Raw department response:", data);

    // Try to detect the array key
    const departmentArray = Array.isArray(data)
      ? data
      : data.departments || data.result || [];

    if (!Array.isArray(departmentArray)) {
      throw new Error("Expected array for departments, but got something else.");
    }

    const mappedDepartments = departmentArray.map((item) => ({
      label: item.DEPTNAME,
      value: item.DEPTID,
    }));

    setDepartments(mappedDepartments);
    console.log("Mapped Departments:", mappedDepartments);
  })
  .catch((err) => {
    console.error("Error fetching departments:", err);
  });


    fetch(`${API_BASE_URL}/fetchSourceMaster`)
      .then((res) => res.json())
      .then((data) => {
        const mappedSources = data.map((item) => ({
          label: item.VAR_SOURCEMST_SOURCE,
          value: item.VAR_SOURCEMST_CODE,
        }));
        setSources(mappedSources);
      })
      .catch((err) => {
        console.error("Error fetching source master:", err);
      });

    fetchCorporations()
      .then((res) => {
        console.log("useEffect -> fetched corporations length:", res?.length, "sample:", res?.[0]);
        setCorporations(res);
      })
      .catch((err) => console.error("fetchCorporations then error", err));
  }, [mnameValue]);


 const fetchComplaintTypes = async (departmentId) => {
  try {
    console.log("📥 Fetching complaint types for:", {
      ulbId: mnameValue,
      departmentId,
    });

    const response = await axios.get(
      `${API_BASE_URL}/fetchComplaintTypes?ulbId=${mnameValue}&departmentId=${departmentId}`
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
    try {
      const response = await axios.get(
        `${API_BASE_URL}/fetchComplaintSubTypes?ulbId=${mnameValue}&complaintTypeId=${complaintTypeId}`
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

  const handleCheckboxChange = (e) => {
    setIsChecked(e.target.checked);
  };
  const tableHeaders = ["SR.No.", "Document Name", "View", "Delete"];
  const tableKeyMapping = {
    "SR.No.": "srNo",
    "Document Name": "docName",
    View: "view",
    Delete: "Delete",
  };

  const handleFileUpload = (file) => {
    setFieldValue("upletter", file);

    if (values.addmore && file) {
      const newDoc = {
        id: Date.now(),
        srNo: documents.length + 1,
        docName: file.name,
        file: file,
      };
      setDocuments((prevDocs) => [...prevDocs, newDoc]);
    }
  };

const handleDelete = (rowIndex) => {
  console.log("Delete clicked for index:", rowIndex); // ✅ Add this
  const confirmDelete = window.confirm("Are you sure you want to delete this document?");
  if (confirmDelete) {
    setDocuments((prevDocs) => prevDocs.filter((_, index) => index !== rowIndex));
  }
};


const handleView = (row) => {
  if (row.imageFile) {
    const fileURL = URL.createObjectURL(row.imageFile);
    const newTab = window.open(fileURL, "_blank");
    if (newTab) {
      newTab.onload = () => URL.revokeObjectURL(fileURL);
    }
  }
};


  useEffect(() => {
    if (selectedDepartmentId) {
      fetchComplaintTypes(selectedDepartmentId);
    }
  }, [selectedDepartmentId, mnameValue]);

  const handleDepartmentChange = (e) => {
    const { value } = e.target;
    setSelectedDepartmentId(value);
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

const resetAllStates = () => {
  setUploadedFile(null);
  setDocuments([]);
  setSelectedMultiImage(null);
  setCaptchaKey(prev => prev + 1);
  setUploadMultiImgKey(prev => prev + 1);
  setUploadPdfKey(prev => prev + 1);
  setUploadPhotoKey(prev => prev + 1);
  setIsChecked(false);
};

  return (
    <div className="form-container">
      {/* <Header />
      <Navbar /> */}
      <div className="d-flex justify-content-end p-2">
         <Link
    to={mnameValue ? `/FrmSearchComplaintStatus` : "/FrmComplaintEntry.jsx"}
     state={{ ulbId: mnameValue }}
    className="btn btn-link"
    onClick={(e) => {
      if (!mnameValue) {
        e.preventDefault();
        alert("Please select a Municipal Corporation first.");
      }
    }}
  >
    {translate("Check your Complaint Status")}
  </Link>
      </div>
      <div >
        <HeaderLabel
          className="headerlabel mt-0"
          text={translate("तक्रार नोंदणी")}
        />
        <hr />
        <Formik
          initialValues={{
            mname:"",
            department: "",
            ctype: "",
            stype: "",
            ward: "",
            cname: "",
            email: "",
            mobileno: "",
            address: "",
            complaint: "",
            source: "",
            landmark: "",
            pdf: null,
          }}
          validationSchema={ValidationSchemas(translate).compentry}
     onSubmit={async (values, { resetForm }) => {
  setLoading(true);
  try {
    const ip = await GetIPAddress();
    const payload = {
      in_UserId: "Guest",
      in_CompltMasID: 1,
      in_ComplNo: "No",
      in_CmpltID: 1,
      in_DeptID: Number(values.department),
      in_AuthorizeUserId: 0,
      in_ComplTypeid: Number(values.ctype),
      in_ComplSubTyp: Number(values.stype),
      in_CustomeNM: values.cname,
      in_CustCntNo: values.mobileno,
      in_Complaint: values.complaint,
      in_CurrentStst: "PA",
      in_cmplRegDate: formattedDate,
      in_CmplRefId: 0,
      in_ComEntryType: "W",
      in_SmsCmplID: null,
      in_Mode: 1,
      in_Address: values.address,
      in_ComplaintSource: "W",
      in_Email: values.email,
      in_prabhagid: Number(values.ward),
      in_landmark: values.landmark,
      in_Location: "",
      in_longitude: "",
      in_latitude: "",
      in_complPlace: "OFFSITE",
      in_sourcid: values.source || "",
      In_orgid: Number(values.mname),
      in_ipaddr:ip,
      in_source: config.source,
      in_propno: "",
      in_citizntype: null,
      in_pincode: null,
    };

    const response = await axios.post(`${API_BASE_URL}/aomcm_complaintmaster_ins`, payload);

    if (response.data?.OUT_ERRORMSG === "-100") {
      const fullMessage = response.data.OUT_UNIQUEID;
      const match = fullMessage.match(/CMP\d+/);
      const compNo = match ? match[0] : null;
      const compId = Number(response.data.OUT_ERRORCODE);

      alert(fullMessage);
      if (!compNo) return;

      // === Multi Document Upload ===
      if (documents.length > 0 && compId) {
        try {
          const deleteRes = await axios.post(`${API_BASE_URL}/deleteComplaintDoc`, {
            CompID: compId,
            CompNo: compNo,
          });

          if (deleteRes.data.success) {
            for (const doc of documents) {
              if (doc.imageFile instanceof File) {
                const base64DocImage = await new Promise((resolve, reject) => {
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    const base64 = reader.result.split(",")[1];
                    resolve(base64);
                  };
                  reader.onerror = reject;
                  reader.readAsDataURL(doc.imageFile);
                });

                await axios.post(`${API_BASE_URL}/insertComplaintDocument`, {
                  CompID: compId,
                  CompNo: compNo,
                  DocumentName: doc.docName || "Document",
                  base64Image: base64DocImage,
                  userID: userId,
                  ULBID: mnameValue,
                });
              }
            }
          } else {
            alert("❌ Failed to delete existing documents.");
          }
        } catch (multiErr) {
          console.error("Multi image upload failed", multiErr);
          alert("Complaint registered but additional image upload failed.");
        }
      }

      // === Single Image Upload ===
      if (uploadedFile instanceof File && compId) {
        try {
          const base64Image = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result.split(",")[1]);
            reader.onerror = reject;
            reader.readAsDataURL(uploadedFile);
          });

         const formData = new FormData();
formData.append("compId", compId);
formData.append("imageFile", uploadedFile); // `file` should be a File object from <input type="file">

const imageUploadRes = await axios.post(
  `${API_BASE_URL}/updateComplaintImage_t`,
  formData,
  {
    headers: {
      "Content-Type": "multipart/form-data",
      // Authorization if required
      // Authorization: `Bearer ${token}`,
    },
  }
);

          console.log("✅ Image upload response:", imageUploadRes.data);
        } catch (imageErr) {
          console.error("Single image upload failed", imageErr);
          alert("Complaint registered but image upload failed.");
        }
      }

      // === PDF Upload ===
      if (compNo && values.pdf instanceof File) {
        try {
          const base64PDF = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result.split(",")[1]);
            reader.onerror = reject;
            reader.readAsDataURL(values.pdf);
          });
 const formData = new FormData();
formData.append('compId', compNo);
formData.append('pdfFile', values.pdf);
                        const pdfUploadRes = await axios.post(`${API_BASE_URL}/updateComplaintPDF_t`, formData, {
  headers: {
    'Content-Type': 'multipart/form-data'  },
});
    
          console.log("PDF upload response:", pdfUploadRes.data);
        } catch (pdfErr) {
          console.error("PDF upload failed", pdfErr);
          alert("Complaint registered but PDF upload failed.");
        }
      }

      resetForm();
      resetAllStates();
    } else {
      alert("Complaint not submitted. Server responded with: " + response.data?.OUT_ERRORMSG);
    }
  } catch (error) {
    console.error("Submission failed:", error);
    alert("Server error occurred.");
  } finally {
    setLoading(false);
  }
}}

        >
          {({ values, handleSubmit, setFieldValue, errors, touched }) =>  {
        React.useEffect(() => {
          setMnameValue(values.mname);
        }, [values.mname]);

        // Auto-select corporation from URL parameter (UID, uid, or ulbId)
        // Works with ANY corporation ID passed as ?UID=123 or ?uid=123 or ?ulbId=123
        React.useEffect(() => {
          try {
            // Only process if corporations are loaded
            if (!Array.isArray(corporations) || !corporations.length) return;

            const urlParams = new URLSearchParams(window.location.search);
            let rawUid = urlParams.get("UID") || urlParams.get("uid") || urlParams.get("ulbId");
            if (!rawUid) return; // no URL parameter

            // URLSearchParams may convert '+' to space during decoding. Restore '+' if present as spaces.
            try {
              rawUid = decodeURIComponent(rawUid);
            } catch (e) {
              // ignore decode errors
            }
            const uid = rawUid.replace(/\s/g, "+").trim();
            console.log("auto-select DEBUG -> raw uid from URL:", rawUid, "normalized uid:", uid);
            // If the UID looks encrypted or contains non-digits, try to decrypt it first
            let uidCandidate = uid;
            try {
              const looksEncrypted = typeof uid === "string" && (uid.length > 8 && /\D/.test(uid));
              if (looksEncrypted) {
                const decrypted = decrypt(uid);
                console.log("auto-select DEBUG -> decrypted uid:", decrypted);
                if (decrypted) {
                  uidCandidate = decrypted;
                }
              }
            } catch (dErr) {
              console.warn("auto-select DEBUG -> decryption failed", dErr);
            }

            // Try to match by corporation value (ID) - EXACT MATCH
            const foundCorporation = corporations.find((c) => {
              const corporationId = c.value !== undefined && c.value !== null ? c.value.toString() : "";
              return corporationId === uidCandidate.toString();
            });
            
            if (foundCorporation) {
              console.log("auto-select DEBUG -> FOUND MATCH:", foundCorporation.label, "value:", foundCorporation.value);
              setFieldValue("mname", foundCorporation.value);
              setMnameValue(foundCorporation.value);
              // disable dropdown when auto-selected from URL
              setMnameDisabled(true);
            } else {
              console.log("auto-select DEBUG -> NO MATCH found for uid:", uid);
              console.log("auto-select DEBUG -> available corporation values:", corporations.map(c => c.value));
              // ensure dropdown is enabled if no auto-selection
              setMnameDisabled(false);
            }
          } catch (err) {
            console.error("Auto-select corporation failed:", err);
          }
        }, [corporations, setFieldValue, setMnameValue]);


        console.log("Formik render -> values.mname:", values.mname, "corporations len:", corporations?.length);

        return (<Form onSubmit={handleSubmit}>
              <div className="row">
                {/* {showMunicipalCorporationField && (/ */}
                <div className="col">
                  <Label
                    text={
                      <>
                        {" "}
                        {translate("Name of Municipal Corporation")} :{" "}
                        <span className="required">*</span>
                      </>
                    }
                  />
                  <Field
                    name="mname"
                    type="dropdown"
                    component={InputField}
                    options={corporations}
                      disabled={mnameDisabled}
                      onChange={(e) => {
                const val = e?.target?.value;
                setFieldValue("mname", val);
                setMnameValue(val);
                // if user manually changes selection, re-enable the dropdown
                setMnameDisabled(false);
              }}
                  />
                  <ErrorMessage
                    name="mname"
                    component="div"
                    className="text-danger"
                  />
                </div>
                {/* )} */}
              </div>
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
                  <Label text={<>{translate("Email")} : </>} />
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
                  <Label  text={
                      <>
                        {translate("Mobile No.")} :{" "}
                        <span className="required">*</span>
                      </>
                    } />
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
                {/* <div className="col">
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
                </div> */}
                 <div className="col">
                  <Label text={<>{translate("PDF")} : </>} />
                  <div className="d-flex flex-column flex-md-row justify-content-between align-items-start">
                    <FileUpload
                     key={uploadPdfKey}
                      name="pdf"
                      onFileUpload={(file) => {
                        console.log("Uploading file:", file);
                        setFieldValue("upletter", file);
                      }}
                      multiple={false}
                      onDelete={() => setFieldValue("pdf", null)}
                    />
                  </div>
                </div>
                <div className="col">
                  <Label text={<>{translate("Landmark")} : </>} />
                  <Field name="landmark" component={InputField} />
                  <ErrorMessage
                    name="landmark"
                    component="div"
                    className="text-danger"
                  />
                </div>
               
              </div>
              <div className="img-row">
                <Label
                  className="img-label"
                  text={<>{translate("Add Photo")} : </>}
                />
                <UploadImg
                  icon={FileText}
                    key={uploadPhotoKey }
                  name="photo"
                  buttonLabel="Choose File"
                  disabled={isChecked}
                  onFileUpload={(file) => setUploadedFile(file)}
                  defaultDocumentImage={defaultDocImg} 
                    className={isChecked ? "disabled-upload" : ""}
                />
                {/* {showMunicipalCorporationField && ( */}
                <div className="img-input mt-3">
                  <input
                    className="me-2 text-align-center"
                    type="checkbox"
                    id="addmore"
                    name="addmore"
                    checked={isChecked}
                    onChange={handleCheckboxChange}
                  />
                  <label htmlFor="addmore">Add Multiple Images</label>
                </div>
                {/* )} */}
              </div>{" "}
              <ErrorMessage
                name="photo"
                component="div"
                className="text-danger"
              />
              {isChecked && (
                <div>
                  <div className="img-row">
                    <Label text={<> {translate("Upload Multiple Images")}  : <span className="required">*</span></>} />
                    <UploadImg
                     key={uploadMultiImgKey}
                      name="images"
                       icon={FileText}
                      defaultDocumentImage={defaultDocImg}
                       onFileUpload={(file) => {
          console.log("Uploading file:", file);
          setSelectedMultiImage(file); // store single file temporarily
        }}
        // multiple={false}
        onDelete={() => setSelectedMultiImage(null)}
                    />
                    <div className="img-btn mt-3">
                      <button className="btn btn-primary py-1 btn-sm " 
                       type="button"
                       onClick={() => {
            if (!selectedMultiImage) {
              alert("Please upload an image first.");
              return;
            }

            const fileName = selectedMultiImage.name || "Document";

            const newDoc = {
              srNo: documents.length + 1,
              docName: fileName,
              imageFile: selectedMultiImage,
            };

            setDocuments([...documents, newDoc]);
  // Reset file input
  setSelectedMultiImage(null);
  // 🔁 Refresh UploadImg component
  setUploadMultiImgKey(prev => prev + 1);
          }}>
                        Add Document
                      </button>
                    </div>
                  </div>
                  <Table
                    headers={tableHeaders}
                    data={documents}
                    keyMapping={tableKeyMapping}
                    showCheckboxInHeader={false} // we don't need select all checkbox
                    customCellRenderer={{
                      view: (value, row, rowIndex) => (
                        <button
                          type="button"
                          className="btn btn-success btn-sm py-1 px-2"
                          onClick={() => handleView(row)}
                        >
                          View
                        </button>
                      ),
                      Delete: (value, row, rowIndex) => (
                        <button
                          type="button"
                          className="btn btn-danger btn-sm py-1 px-2"
                          onClick={() => handleDelete(rowIndex)}
                        >
                          Delete
                        </button>
                      ),
                    }}
                  />
                </div>
              )}
              {/* {showMunicipalCorporationField && ( */}
                <div className="row">
                  <div className="captcha">
                    <Captcha key={captchaKey} onValidate={setCaptchaValid} />
                  </div>
                </div>
              {/* )} */}
              <div className="button-group">
                <SaveButton type="submit" text={translate("Submit")} />
              </div>
            </Form>
  )}}
        </Formik>
      </div>
    </div>
  );
};

export default FrmComplaintEntry;