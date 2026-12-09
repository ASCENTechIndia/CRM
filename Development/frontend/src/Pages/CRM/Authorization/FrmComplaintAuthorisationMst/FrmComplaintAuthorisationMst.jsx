import React,{useState, useEffect,useRef} from 'react'
import { useLocation } from "react-router-dom";
import Header from '../../../../HOC/Header/Header';
import HeaderLabel from '../../../../Components/HeaderLabel/HeaderLabel';
import Navbar from '../../../../HOC/Navbar/Navbar';
import InputField from '../../../../Components/InputField/InputField';
import SaveButton from '../../../../Components/Buttons_save/Savebutton';
import { useLanguage } from '../../../../Context/LanguageProvider';
import { Formik, Form, Field, ErrorMessage } from "formik";
import Label from '../../../../Components/Label/Label';
import { ValidationSchemas } from '../../../../HOC/Validation/Validation';
import FileUpload from '../../../../Components/FileUpload/FileUpload';
import TextArea from '../../../../Components/TextArea/textarea'
import Captcha from '../../../../HOC/Captcha/Captcha'
import "./FrmComplaintAuthorisationMst.css"
import Table from '../../../../Components/Table/Table';
import PhotoPreview from '../../../../Components/Photopreview/PhotoPreview';
import { useAuth } from "../../../../Context/AuthContext";
import apiService from '../../../../../apiService';
import { useNavigate } from "react-router-dom";
import axios from 'axios';
import config from '../../../../utils/config';
import GetIPAddress from '../../../../utils/ipHelper';

const FrmComplaintAuthorizationMst = () => {
   const navigate = useNavigate();
      const { translate } = useLanguage();
      const { user } = useAuth();
      const ulbId = user?.ulbId;
      const userId = user?.userId;
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const [itemData, setItemData] = useState(() => {
      try {
        return JSON.parse(queryParams.get("data") || "{}");
      } catch {
        return {};
      }
    });

    const incomingApplino =
      queryParams.get("applino") ||
      queryParams.get("complaintNo") ||
      queryParams.get("cmplno") ||
      location.state?.applino ||
      location.state?.complaintNo ||
      localStorage.getItem("applino");

    const NUM_COMPLNT_ID = itemData?.NUM_COMPLNT_ID;
    const cmplno = itemData?.VAR_COMPLNT_CMPLNO || incomingApplino || "";
    const deptIds = queryParams.get("deptIds");
    const [complaintSubtypes, setComplaintSubtypes] = useState([]);
    const [image, setImage] = useState(null);
    const [documents, setDocuments] = useState([]);
    const allDeptIds = deptIds || "";
    const [address, setAddress] = useState("");
    const [deptOptions, setDeptOptions] = useState([]);
    const [clickedButton, setClickedButton] = useState("");
    const resetFlag = useRef(false);

    // Auto-fetch complaint details if navigated directly with applino / complaintNo
    useEffect(() => {
      if (!incomingApplino || itemData?.NUM_COMPLNT_ID) return;

      const fetchComplaintDetails = async () => {
        try {
          const orgUlbId = ulbId || localStorage.getItem("ulbId") || 2;
          console.log("🔍 [FrmComplaintAuthorisationMst] Auto-fetching complaint details for:", incomingApplino);
          const res = await axios.get(`${API_BASE_URL}/fetchLatestComplaint`, {
            params: {
              complaintNo: incomingApplino,
              ulbId: orgUlbId,
            },
          });

          if (res.data && Array.isArray(res.data) && res.data.length > 0) {
            console.log("✅ [FrmComplaintAuthorisationMst] Complaint loaded:", res.data[0]);
            setItemData(res.data[0]);
          } else if (res.data && typeof res.data === "object" && res.data.NUM_COMPLNT_ID) {
            setItemData(res.data);
          }
        } catch (err) {
          console.error("❌ [FrmComplaintAuthorisationMst] Error fetching complaint:", err);
        }
      };

      fetchComplaintDetails();
    }, [incomingApplino, ulbId, itemData?.NUM_COMPLNT_ID]);
    
useEffect(() => {
  const fetchDeptConfig = async () => {
    try {
      const deptIds = Array.isArray(user?.depts)
        ? user.depts
        : user?.deptId
        ? [user.deptId]
        : [];

      console.log("🟢 User depts:", user?.depts);
      console.log("🟢 User deptId:", user?.deptId);
      console.log("🟢 Computed deptIds array:", deptIds);

      const dptConfigParam = deptIds.join(",");
      console.log("🟢 dptConfigParam:", dptConfigParam);

      if (ulbId && dptConfigParam) {
        const response = await axios.get(
          `${API_BASE_URL}/getDeptConfig?ulbId=${ulbId}&dptConfig=${dptConfigParam}`
        );

        console.log("✅ Dept config response:", response.data);

        if (response.data && Array.isArray(response.data)) {
          const options = response.data.map((dept) => ({
            label: dept.DEPTNAME,
            value: dept.DEPTID,
          }));
          setDeptOptions(options);
        } else {
          console.error("Invalid department data format:", response.data);
          setDeptOptions([]);
        }
      } else {
        console.warn("⚠️ Missing ulbId or dptConfigParam", { ulbId, dptConfigParam });
      }
    } catch (error) {
      console.error("Error fetching dept config:", error);
      setDeptOptions([]);
    }
  };

  fetchDeptConfig();
}, [ulbId, user?.depts, user?.deptId]);

useEffect(() => {
  if (!ulbId || !itemData?.NUM_COMPLNT_CMPLTTYPEID) return;

  const fetchComplaintSubtypes = async () => {
    try {
     const response = await axios.get(`${API_BASE_URL}/getComplaintSubtypes_t`, {
  params: {
    ulbId,
    complaintTypeId: itemData.NUM_COMPLNT_CMPLTTYPEID,
  },
});
      if (response.data && Array.isArray(response.data)) {
        const options = response.data.map((subtype) => ({
          label: subtype.VAR_COMPLSUBTYPE_SUBTUPE,
          value: subtype.NUM_COMPLSUBTYPE_ID
        }));
        setComplaintSubtypes(options);
      } else {
        console.error("Invalid response data:", response.data);
      }
    } catch (error) {
      console.error("Error fetching complaint subtypes:", error);
    }
  };

  fetchComplaintSubtypes();
}, [ulbId, itemData?.NUM_COMPLNT_CMPLTTYPEID]);
useEffect(() => {
  if (cmplno && ulbId ) {
    // Fetch address first
    apiService
      .get(`getComplaintAddress`, { cmplno, ulbId })
      .then((res) => {
        setAddress(res.data?.ADDRESS || "");
      })
      .catch((err) => {
        console.error("Error fetching address:", err);
      });
  }
}, [cmplno, ulbId]); // ✅ Include NUM_COMPLNT_ID in dependency array
useEffect(() => {
  if (cmplno && ulbId && NUM_COMPLNT_ID) {
    let mainImageBase64 = null;

    // Step 1: Get main image
    apiService
      .get(`getComplaintImage`, { complaintNo: cmplno, ulbId })
      .then((res) => {
        mainImageBase64 = res.data?.image || null;

        // ✅ Set only the main image directly, not in table
        if (mainImageBase64) {
          setImage(`data:image/jpeg;base64,${mainImageBase64}`);
        } else {
          setImage("");
        }

        // Step 2: Fetch additional documents
        axios
          .get(`${API_BASE_URL}/fetchComplaintDocuments`, {
            params: {
              complntid: Number(NUM_COMPLNT_ID),
              cmplno: String(cmplno).trim(),
            },
          })
          .then((docRes) => {
            const fetchedDocs = Array.isArray(docRes.data) ? docRes.data : [];

            // ✅ Only include additional documents (not main image)
            const processedDocs = fetchedDocs.map((doc, index) => {
              const ext = doc.DocumentName?.split(".").pop()?.toLowerCase();
              const mimeType =
                ext === "png"
                  ? "image/png"
                  : ext === "pdf"
                  ? "application/pdf"
                  : "image/jpeg";

              return {
                id: doc.id || index + 1,
                name: doc.DocumentName || `Document ${index + 1}`,
                imageUrl: `data:${mimeType};base64,${doc.doc_image}`,
              };
            });

            setDocuments(processedDocs);
          })
          .catch((docErr) => {
            console.error("❌ Error fetching documents:", docErr);
            setDocuments([]);
          });
      })
      .catch((mainErr) => {
        console.error("❌ Error fetching main image:", mainErr);
        setImage("");
      });
  }
}, [cmplno, ulbId, NUM_COMPLNT_ID]);


  function formatToYMDHM(dateString) {
    if (!dateString) return "";
    try {
      const d = new Date(dateString);
      if (isNaN(d.getTime())) return "";
      return d.toISOString().slice(0, 16).replace("T", " ");
    } catch {
      return "";
    }
  }
const handleViewImage = (base64Url) => {
  const byteString = atob(base64Url.split(',')[1]);
  const mimeString = base64Url.split(',')[0].split(':')[1].split(';')[0];

  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }

  const blob = new Blob([ab], { type: mimeString });
  const blobUrl = URL.createObjectURL(blob);
  window.open(blobUrl, '_blank');
};

  return (
      <div>
           <Header />
            <Navbar />
            <div className="form-container">
              <HeaderLabel
                className="headerlabel"
                text={translate("तक्रार अधिकृतता")}
              />
              <hr /> 
              <Formik
  enableReinitialize={true}
  initialValues={{
    mname: "",
    dept: itemData?.NUM_COMPLNT_DEPTID || "",
    ctype: itemData?.NUM_COMPLNT_CMPLSUBTYPID || "",
    cno: cmplno || "",
    cdate: formatToYMDHM(itemData?.DAT_COMPLNT_INSDATE),
    stype: "",
    ward: "",
    custname: itemData?.VAR_COMPLNT_CUSTNAME || "",
    email: "",
    phoneno: itemData?.NUM_COMPLNT_CUSTCNTNO || "",
    address: address || "",
    complaint: itemData?.VAR_COMPLNT_COMPLAINT || "",
    source: "",
    landmark: "",
    pdf: "",
    rtype: "",
    reason: ""
  }}
 validationSchema={
        clickedButton === "authorize" ? ValidationSchemas(translate).authmaster : null
      }  onSubmit={async (values, { setSubmitting,resetForm }) => {
        const ip=await GetIPAddress();
    try {
      const payload = {
        in_UserId: userId, 
        in_CmplNo: values.cno,
        in_deptid: values.dept,
        in_cmpltypid: itemData.NUM_COMPLNT_CMPLTTYPEID,
        in_cmplsubtypid: itemData.NUM_COMPLNT_CMPLSUBTYPID, 
        in_Status : clickedButton === "reject" ? "N" : values.rtype,
        in_remark: values.reason || "",
        in_cmplntdesc: itemData.VAR_COMPLNT_COMPLAINT,
        in_Corpid: ulbId, 
        in_ipaddr: ip, 
        in_source: config.source
      };
  
      const response = await apiService.post(`aomcm_complaintauth_ins`, payload);
      console.log("Response:", response.data);
      alert(response.data.OUT_ERRORMSG);
      resetFlag.current = true;
      resetForm();
      navigate("/Transactions/FrmComplaintAuthorisationList");
    } catch (err) {
      console.error("Authorization error:", err);
      alert("Something went wrong while authorizing the complaint.");
    } finally {
      setSubmitting(false);
    }
  }}
>
      {({ values, setFieldValue,resetForm }) =>   {
    useEffect(() => {
        if (resetFlag.current) {
    resetFlag.current = false;
    return; // Skip auto-update after reset
  }
      if (values.rtype === "Y") {
        setFieldValue("reason", "Accept");
      } else {
        setFieldValue("reason", "Reject");
      }
    }, [values.rtype]);

    return (      <Form className="main-form container-fluid">
  <div className="row g-4">
    {/* Left side fields */}
    <div className="col-12 col-md-7">
      {/* Department */}
      <div className="mb-3">
        <Label text={`${translate("Department")} :`} />
        <Field name="dept" type="dropdown" component={InputField}  options={deptOptions}   />
        <ErrorMessage name="dept" component="div" className="text-danger" />
      </div>

      {/* Complaint Type */}
      <div className="mb-3">
        <Label text={`${translate("Complaint Type")} :`} />
        <Field name="ctype" type="dropdown" component={InputField}    options={complaintSubtypes}  />
        <ErrorMessage name="ctype" component="div" className="text-danger" />
      </div>

      {/* Complaint No + Date */}
      <div className="mb-3">
        <Label text={`${translate("Complaint No.")} :`} />
        <div className="row g-2">
          <div className="col-6">
            <Field name="cno" className="form-control" component={InputField} disabled={true}/>
            <ErrorMessage name="cno" component="div" className="text-danger" />
          </div>
          <div className="col-6">
            <Field name="cdate" className="form-control" component={InputField} disabled={true}/>
            <ErrorMessage name="cdate" component="div" className="text-danger" />
          </div>
        </div>
      </div>

      {/* Customer's Name */}
      <div className="mb-3">
        <Label text={`${translate("Customer's Name")} :`} />
        <Field name="custname" component={InputField} disabled={true}/>
        <ErrorMessage name="custname" component="div" className="text-danger" />
      </div>
    </div>

    {/* Right side - Photo Preview */}
    <div className="col-11 col-md-3 d-flex flex-column align-items-center">
      <PhotoPreview image={image}  />
      <ErrorMessage name="stype" component="div" className="text-danger" />
    </div>
  </div>

  {/* Phone No. & Address + Complaint */}
  <div className="row g-5" >
    <div className="col-12 col-md-6">
      <div className="mb-3">
        <Label text={`${translate("Phone No.")} :`} />
        <Field name="phoneno" component={InputField} disabled={true}/>
        <ErrorMessage name="phoneno" component="div" className="text-danger" />
      </div>

      <div className="mb-3">
        <Label text={`${translate("Address")} :`} />
        <Field name="address" component={TextArea} placeholder="XYZ, Vasai" disabled={true} />
        <ErrorMessage name="address" component="div" className="text-danger" />
      </div>
    </div>

    <div className="col-11 col-md-5" >
      <Label text={`${translate("Complaint")} :`} />
      <Field name="complaint" component={TextArea} disabled={true} />
      <ErrorMessage name="complaint" component="div" className="text-danger" />
    </div>
  </div>

  {/* Reason for Rejection Section */}
  <div className="mt-4">
    <div className="row mb-2" >
      <div className="col">
        <Label text={<>{translate("[Reason for Rejection]")} : <span className="required">*</span></>} />
      </div>
    </div>

    <div className="row g-5" >
      <div className="col-12 col-md-6">
        <Label text={`${translate("Reason Type")} :`} />
        <Field name="rtype" type="dropdown" component={InputField} 
         options={[
      { label: "Accept", value: "Y" },
      { label: "Reject", value: "N" },
    ]}/>
        <ErrorMessage name="rtype" component="div" className="text-danger" />
      </div>

      <div className="col-11 col-md-5">
        <Label text={`${translate("Reason")} :`} />
        <Field name="reason" component={TextArea} />
        <ErrorMessage name="reason" component="div" className="text-danger" />
      </div>
    </div>
  
{documents.length > 0 && (
  <div className="col-12 mt-3">
    <h5>Image : </h5>
   <table className="table">
  <thead>
    <tr>
      <th>Sr. No.</th>
      <th>Document Name</th>
      <th>View</th>
    </tr>
  </thead>
  <tbody>
    {documents.map((doc, index) => (
      <tr key={doc.id}>
        <td>{index + 1}</td>
        <td>{doc.name}</td>
        <td>
          <button type="button"
            onClick={() => handleViewImage(doc.imageUrl)}
            className="btn btn-link"
          >
            View
          </button>
        </td>
      </tr>
    ))}
  </tbody>
</table>
  </div>
)}
  </div>

  {/* Buttons */}
  <div className="button-group">
    <SaveButton type="submit" text={translate("Authorize")}  onClick={() => setClickedButton("authorize")} />
    <SaveButton type="submit" text={translate("Reject")}  onClick={() => setClickedButton("reject")}/>
    <SaveButton type="button" text={translate("Back")}   onClick={() => navigate(-1)}/>
  </div>
</Form>)}}
</Formik>
              </div>
        </div>
  )
}

export default FrmComplaintAuthorizationMst;