import React,{useState, useEffect , } from 'react'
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
import CalendarIcon from '../../../../Components/Calendar/CalendarIcon';
import Table from '../../../../Components/Table/Table';
import "./FrmAssignComplaintMst.css"
import PhotoPreview from '../../../../Components/Photopreview/PhotoPreview';
import apiService from '../../../../../apiService';
import { useAuth } from "../../../../Context/AuthContext";
import { useLocation, useNavigate } from "react-router-dom";
import axios from 'axios';
import config from '../../../../utils/config';
import GetIPAddress from '../../../../utils/ipHelper';

const FrmAssignComplaintMst = () => {
      const { user } = useAuth(); 
      const ulbId = user?.ulbId;
      const deptIds = user?.depts;
      const deptId = user?.deptId;
      const userId = user?.userId;
      const { translate } = useLanguage();
      const navigate = useNavigate();
          const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const [isChecked, setIsChecked] = useState(false);
    const [dob, setDob] = useState(null);
    const [address, setAddress] = useState('');
    const [ward, setWard] = useState(null);
    const [wardOptions, setWardOptions] = useState([]);
    const [userOptions, setUserOptions] = useState([]);
    const [departmentOptions, setDepartmentOptions] = useState([]);
    const [designationOptions, setDesignationOptions] = useState([]);
    const [selectedDepartmentId, setSelectedDepartmentId] = useState('');
    const [userbyidOptions, setUserbyIdOptions] = useState('');
    const [selectedDesignationId, setSelectedDesignationId] = useState('');
    const [isDesignationSelected, setIsDesignationSelected] = useState(false);
    const [isDepartmentSelected, setIsDepartmentSelected] = useState(false);
    const [designationIdOptions, setDesignationIdOptions]  = useState('');
    const [selectedComplaintType,setSelectedComplaintType] = useState('');
    const [complaintTypeOptions, setComplaintTypeOptions] = useState([]);
    const [complaintSubtypeOptions, setComplaintSubtypeOptions] = useState([]);
    const [latestStatus, setLatestStatus] = useState(null);
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const [isEditable, setIsEditable] = useState(false);

    const [complaintData, setComplaintData] = useState(() => {
      if (location.state?.complaintData) {
        return location.state.complaintData;
      }
      try {
        const parsed = JSON.parse(queryParams.get("data") || "{}");
        if (Object.keys(parsed).length > 0) return parsed;
      } catch {
        // ignore
      }
      return {};
    });

    const incomingApplino =
      queryParams.get("applino") ||
      queryParams.get("complaintNo") ||
      queryParams.get("cmplno") ||
      location.state?.applino ||
      location.state?.complaintNo ||
      localStorage.getItem("applino");

    const compno = complaintData?.VAR_COMPLNT_CMPLNO || incomingApplino || "";
    const NUM_COMPLNT_ID = complaintData?.NUM_COMPLNT_ID;
    const [complaintStatusData, setComplaintStatusData] = useState(null);
    const comlid = location.state?.complid;
    console.log('Received data:', complaintData);
    const [imgData, setImgData] = useState(null);

    // Auto-fetch complaint details if navigated directly with applino / complaintNo
    useEffect(() => {
      if (!incomingApplino || complaintData?.NUM_COMPLNT_ID) return;

      const fetchComplaintDetails = async () => {
        try {
          const orgUlbId = ulbId || localStorage.getItem("ulbId") || 2;
          console.log("🔍 [FrmAssignComplaintMst] Auto-fetching complaint details for:", incomingApplino);
          let res = await axios.get(`${API_BASE_URL}/fetchLatestComplaint`, {
            params: {
              complaintNo: incomingApplino,
              ulbId: orgUlbId,
            },
          });

          if ((!res.data || (Array.isArray(res.data) && res.data.length === 0)) && incomingApplino) {
            // Fallback retry without ulbId filter if not found
            res = await axios.get(`${API_BASE_URL}/fetchLatestComplaint`, {
              params: { complaintNo: incomingApplino },
            });
          }

          if (res.data && Array.isArray(res.data) && res.data.length > 0) {
            console.log("✅ [FrmAssignComplaintMst] Complaint loaded:", res.data[0]);
            setComplaintData(res.data[0]);
          } else if (res.data && typeof res.data === "object" && res.data.NUM_COMPLNT_ID) {
            setComplaintData(res.data);
          }
        } catch (err) {
          console.error("❌ [FrmAssignComplaintMst] Error fetching complaint:", err);
        }
      };

      fetchComplaintDetails();
    }, [incomingApplino, ulbId, complaintData?.NUM_COMPLNT_ID]);

    useEffect(() => {
      if (location.state?.complaintData) {
        setComplaintData(location.state.complaintData);
      }
    }, [location.state?.complaintData]);

useEffect(() => {
  if (compno) {
    axios
      .get(`${API_BASE_URL}/getComplaintImage_t`, {
        params: {
          CompNo: compno,
          OrgId: ulbId,
        },
      })
      .then((res) => {
        const data = res.data;

        if (data.image && data.image.startsWith("data:image")) {
          setImgData(data.image); // ✅ Already a complete Data URL
        } else if (data.image) {
          const cleaned = data.image.trim().replace(/(\r\n|\n|\r)/gm, "");
          setImgData(`data:image/jpeg;base64,${cleaned}`); // ✅ Construct Data URL
        } else {
          // ❌ No image from first API — call fallback
          fetchFallbackImage();
        }
      })
      .catch((err) => {
        console.error("Error fetching primary image:", err);
        fetchFallbackImage(); // fallback even if first call fails
      });
  } else {
    setImgData(null);
  }

  // Fallback function to fetch from fetchComplaintDocuments
  function fetchFallbackImage() {
    if (!NUM_COMPLNT_ID || !compno) return;

    axios
      .get(`${API_BASE_URL}/fetchComplaintDocuments`, {
        params: {
          complntid: Number(NUM_COMPLNT_ID),
          cmplno: String(compno).trim(),
        },
      })
      .then((docRes) => {
        const documents = docRes.data;
        // console.log("Fallback documents:", documents);

        if (Array.isArray(documents) && documents.length > 0) {
          documents.sort((a, b) => a.id - b.id); // Optional: show first added image
          const firstDoc = documents[0];
          const base64 = firstDoc?.doc_image;

          if (base64 && typeof base64 === "string") {
            const extension = firstDoc.DocumentName?.split(".").pop()?.toLowerCase();
            const mimeType = extension === "png" ? "image/png" : "image/jpeg";
            const imageDataUrl = `data:${mimeType};base64,${base64}`;
            setImgData(imageDataUrl); // ✅ Set fallback image
          } else {
            console.warn("Invalid base64 format in fallback image.");
            setImgData(null);
          }
        } else {
          console.warn("No fallback documents found.");
          setImgData(null);
        }
      })
      .catch((err) => {
        console.error("Error fetching fallback image:", err);
        setImgData(null);
      });
  }
}, [compno, ulbId, compno, NUM_COMPLNT_ID]);


// Log after update
useEffect(() => {
  if (imgData) {
    // console.log("🧪 Final imgData =", imgData.substring(0, 100));
  }
}, [imgData]);


    useEffect(() => {
      if(!ulbId && !compno) return;
      const fetchComplaintAddress = async () => {
        try {
        const response = await axios.get(`${API_BASE_URL}/complaint-address`, {
  params: {
    ulbId: ulbId,
    complaintNo: compno
  }
});
          if (response.data && response.data.ADDRESS) {
            setAddress(response.data.ADDRESS);
            setWard(response.data.PRABHAGID);
          }
        } catch (error) {
          console.error('Failed to fetch complaint address:', error);
        }
      };
    
      fetchComplaintAddress();
    }, [ulbId, compno]);
    
    useEffect(() => {
      if(!ulbId && !deptIds && !selectedDepartmentId && !selectedDesignationId && !complaintData?.NUM_COMPLNT_DEPTID) return;
     axios.get(`${API_BASE_URL}/getWardList_tra`, {
  params: { orgId: ulbId }
})
        .then((res) => {
          const options = res.data.map((ward) => ({
            label: ward.WARDNAME,
            value: ward.WARDID
          }));
          setWardOptions(options);
        })
        .catch((err) => {
          console.error("Failed to fetch ward list:", err);
        });
        axios.get(`${API_BASE_URL}/getUserList_t` , {
          params: {orgId :ulbId},})
        .then((res) => {
          const options = res.data.map((userlist) => ({
            label: userlist.USERNAME,
            value: userlist.USERID
          }));
          setUserOptions(options);
        })
        .catch((err) => {
          console.error("Failed to fetch user list:", err);
        });
let url = `${API_BASE_URL}/getDepartmentList_t?orgId=${ulbId}`;
if (deptIds && deptIds !== "null") {
  url += `&deptIds=${deptIds}`;
}


axios.get(url)
  .then((res) => {
    const options = res.data.map((department) => ({
      label: department.DEPTNAME,
      value: department.DEPTID,
    }));
    // console.log("ulbId:", ulbId, "deptIds:", deptIds);
    // console.log("res.data 👉", res.data);
    setDepartmentOptions(options);
  })
  .catch((err) => {
    console.error("Failed to fetch department list:", err);
  });

     const normalizedDeptIds = deptIds == null || deptIds === "null" ? "" : deptIds;

apiService
  .get(`fetchDeptNameAndDeptId/${ulbId}/${normalizedDeptIds}`)
  .then((res) => {
    const options = Array.isArray(res.data)
      ? res.data.map((department) => ({
          label: department.DEPTNAME,
          value: department.DEPTID,
        }))
      : [];

    setDepartmentOptions(options);
  })
  .catch((err) => {
    console.error("❌ Failed to fetch department list:", err);
  });

      
      // Fetch designation list by department and org
    //  const normalizedDeptIds = deptIds == null || deptIds === "null" ? "" : deptIds;

// 1️⃣ getDesignationList_t
let designationListUrl = `${API_BASE_URL}/getDesignationList_t?orgId=${ulbId}`;
if (normalizedDeptIds) {
  designationListUrl += `&deptIds=${normalizedDeptIds}`;
}

axios.get(designationListUrl)
  .then((res) => {
    const options = Array.isArray(res.data)
      ? res.data.map((designationId) => ({
          label: designationId.DESIG_ENAME,
          value: designationId.DESIG_ID
        }))
      : [];
    setDesignationIdOptions(options);
  })
  .catch((err) => {
    console.error("Failed to fetch designation by ID list:", err);
  });



// 2️⃣ designationsByOrgAndDepts
axios.get(`${API_BASE_URL}/designationsByOrgAndDepts?orgId=${ulbId}&deptIds=${selectedDepartmentId || complaintData?.NUM_COMPLNT_DEPTID}`)
  .then((res) => {
    const options = Array.isArray(res.data)
      ? res.data.map((designation) => ({
          label: designation.DESIG_ENAME,
          value: designation.DESIG_ID
        }))
      : [];
    setDesignationOptions(options);
  })
  .catch((err) => {
    console.error("Failed to fetch designation list:", err);
  });

      // Fetch users by department, designation, and org
      axios.post(`${API_BASE_URL}/getUsersByDeptAndDesig_tr`, { deptId: selectedDepartmentId || complaintData?.NUM_COMPLNT_DEPTID, desigId: selectedDesignationId, orgId: ulbId })
        .then((res) => {
          const options = res.data?.map((userlistbyId) => ({
            label: userlistbyId.VAR_USER_USERNAME,
            value: userlistbyId.NUM_USER_USERID
          })) || [];
          setUserbyIdOptions(options);
        })
        .catch((err) => {
          console.error("Failed to fetch users list:", err);
        });

        axios.get(`${API_BASE_URL}/ComplaintTypesByUlbId/${ulbId}`)
        .then(res => {
          const formattedOptions = res.data.map(item => ({
            label: item.VAR_COMPLNTTYP_TYPE,
            value: item.NUM_COMPLNTTYP_ID
          }));
          setComplaintTypeOptions(formattedOptions);
        })
        .catch(err => {
          console.error("Error fetching complaint types:", err);
        });
    }, [ulbId, deptIds,selectedDepartmentId, selectedDesignationId, complaintData?.NUM_COMPLNT_DEPTID]);

    const fetchComplaintSubtypes = async (typeId) => {
      // console.log("ulbId before API call:", ulbId); 
      // console.log("Calling fetchComplaintSubtypes with typeId:", typeId); // Log typeId value
    
      if (!ulbId || !typeId) {
        console.warn("ulbId or typeId is undefined, skipping API call.");
        return;  
      }
    
      try {
      const res = await axios.get(`${API_BASE_URL}/ComplaintSubtypes`, {
  params: {
    ulbId: ulbId,
    typeId: typeId
  }
});
        if (res.data.success) {
          const options = res.data.data.map(item => ({
            label: item.VAR_COMPLSUBTYPE_SUBTUPE,
            value: item.NUM_COMPLSUBTYPE_ID
          }));
          // console.log("Subtype options:", options);
          setComplaintSubtypeOptions(options);
          console.log("Fetching subtypes for typeId:", typeId);
        } else {
          console.warn("No subtype data found");
          setComplaintSubtypeOptions([]); // Ensure we clear the options if no data
        }
      } catch (err) {
        console.error('Error fetching subtypes:', err);
        setComplaintSubtypeOptions([]); // Clear on error too
      }
    };
    useEffect(() => {
      if (ulbId && complaintData?.NUM_COMPLNT_CMPLTTYPEID) {
        // console.log("Triggering fetchComplaintSubtypes with ulbId and typeId:", ulbId, complaintData.NUM_COMPLNT_CMPLTTYPEID);
        fetchComplaintSubtypes(complaintData.NUM_COMPLNT_CMPLTTYPEID);
      }
    }, [ulbId, complaintData?.NUM_COMPLNT_CMPLTTYPEID]);
    
    useEffect(() => {
      // console.log("Triggering fetchComplaintSubtypes with ulbId and typeId:", ulbId, complaintData.NUM_COMPLNT_CMPLTTYPEID);
      if (ulbId && complaintData?.NUM_COMPLNT_CMPLTTYPEID) {
        // console.log("Valid typeId found, calling fetchComplaintSubtypes.");
        fetchComplaintSubtypes(complaintData.NUM_COMPLNT_CMPLTTYPEID);
      } else {
        console.warn("Missing ulbId or complaintData.NUM_COMPLNT_CMPLTTYPEID, skipping fetch.");
      }
    }, [ulbId, complaintData?.NUM_COMPLNT_CMPLTTYPEID]);  // Dependency on ulbId and complaintData.NUM_COMPLNT_CMPLTTYPEID
    
    const handleComplaintTypeChange = (selectedOption) => {
      // console.log("Selected Option:", selectedOption); // Should log { label: ..., value: ... }
      if (selectedOption && selectedOption.value) {
        setSelectedComplaintType(selectedOption.value); // Update the selected complaint type
        fetchComplaintSubtypes(selectedOption.value); // Fetch subtypes for the new complaint type
      } else {
        console.error("Invalid selected option:", selectedOption);
      }
    };
    
    useEffect(() => {
      if (complaintData?.NUM_COMPLNT_CMPLTTYPEID) {
        fetchComplaintSubtypes(complaintData.NUM_COMPLNT_CMPLTTYPEID);
      }
    }, [complaintData?.NUM_COMPLNT_CMPLTTYPEID]);
    
    
    
    const handleDepartmentChange = (e) => {
      const selectedValue = e.target.value;
      setSelectedDepartmentId(selectedValue); 
      setIsDepartmentSelected(!!selectedValue);
    };

    const handleDesignationChange = (e) => {
      const selectedValue = e.target.value;
      setSelectedDesignationId(selectedValue);  
      setIsDesignationSelected(!!selectedValue); 
    };
    const handleDownloadPDF = async () => {
  if (!compno) {
    console.error("Complaint number is missing!");
    return;
  }

  try {
    const response = await axios.get(`${API_BASE_URL}/getComplaintPDF_e`, {
      params: { orgId: ulbId, complaintNo: compno },
    });

    let base64 = response.data.pdf;

    if (!base64) {
      alert("No PDF data found!");
      return;
    }

    // 🔹 Remove prefix if present
    if (base64.startsWith("data:application/pdf;base64,")) {
      base64 = base64.replace("data:application/pdf;base64,", "");
    }

    // 🔹 Clean up string
    base64 = base64.trim().replace(/[\r\n]+/g, "");

    // 🔹 Convert to Blob and download
    const byteCharacters = atob(base64);
    const byteNumbers = Array.from(byteCharacters, (char) => char.charCodeAt(0));
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: "application/pdf" });

    const link = document.createElement("a");
    link.href = window.URL.createObjectURL(blob);
    link.download = `${compno}.pdf`;
    link.click();
  } catch (error) {
    console.error("Failed to download PDF:", error);
    alert("No PDF found.");
  }
};

 
    useEffect(() => {
      const fetchComplaintStatus = async () => {
        if (complaintData?.VAR_COMPLNT_CURRENTSTATUS === "WA" || complaintData?.VAR_COMPLNT_CURRENTSTATUS === "CL") {
          try {
          const response = await axios.get(`${API_BASE_URL}/ComplaintDetailByCurrentStatus`, {
  params: {
    ulbId: ulbId,
    complaintNo: compno,
    currentStatus: complaintData?.VAR_COMPLNT_CURRENTSTATUS
  }
});
            if (response.data.success) {
              setComplaintStatusData(response.data.data[0]); // Assuming single result
            }
          } catch (error) {
            console.error("Error fetching complaint status:", error);
          }
        } else {
          setComplaintStatusData(null); // Clear if not WA/CL
        }
      };
    
      fetchComplaintStatus();
    }, [complaintData?.VAR_COMPLNT_CURRENTSTATUS, compno]);
    const formatToOracleDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN",
                      "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const day = String(date.getDate()).padStart(2, "0");
  const month = monthNames[date.getMonth()];
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

const handleSubmit = async (values) => {
  const isUpdate = !!complaintData?.NUM_COMPLNT_ID; // if ID exists → update
const ip=await GetIPAddress();
  const payload = {
    in_UserId: userId,
    in_ID: isUpdate ? complaintData?.NUM_COMPLNT_ID : null, // ✅ only ID changes
    in_CmplNo: complaintData?.VAR_COMPLNT_CMPLNO || compno,            // ✅ do not touch

    in_deptid: values.dept,
    in_desgid: values.status,
    in_assgnuserid: values.atuser,
    in_cmpltypid: complaintData?.NUM_COMPLNT_CMPLTTYPEID,
    in_cmplsubtypid: complaintData?.NUM_COMPLNT_CMPLSUBTYPID,

    in_srvclasgDt: formatToOracleDate(values.sercalladate),
    in_srvclatdDt: "",
    in_remark: values.remark,
    in_srvclstatu: "AU",

    in_actiontypeid: "",
    in_escamatrixid: "",
    in_AuthId:userId,

    in_Status:"WA",
    in_Mode: 1,

    in_CorpId: ulbId,
    in_PotholeSize: "",
    in_PrabhagId: values.ward,
    in_ipaddr: ip,
    in_source: config.source,
    in_CRMTyep : values.radiobtn3
  };
  console.log("Prepared payload for submission:", payload);
  try {
    const response = await apiService.post("aomcm_complaintdet_ins", payload);
    // console.log("🟨 Payload sent:", payload);
    localStorage.setItem("selectedComplaintId", payload.in_ID);
    if (response.data.OUT_ERRORCODE === -100) {
      alert(response.data.OUT_ERRORMSG);
       navigate("/Transactions/FrmAssignComplaintList")

    } else {
      alert("Something went wrong: " + response.data.OUT_ERRORMSG);
    }
  } catch (error) {
    console.error("❌ Submit Error:", error);
    alert("Server Error!");
  }
};

useEffect(() => {
  if (!compno) return;

  axios.get(`${API_BASE_URL}/fetchLatestComplaintStatus`, {
    params: {
      complaintNo: compno,
      serviceStatusPD: "",
      serviceStatusCL: "",
    },
  })
  .then((res) => {
    const data = res.data?.[0];
    if (data) {
      setLatestStatus({
        designationId: Number(data.NUM_CMLTDET_DESGID),
        assignUserId: data.NUM_CMLTDET_ASSGNUSERID
      });

      setSelectedDesignationId(Number(data.NUM_CMLTDET_DESGID));
    }
  })
  .catch((err) => {
    console.error("Error fetching latest status:", err);
  });
}, [compno]);

  return (
      <div>
           <Header />
            <Navbar />
            <div className="form-container">
              <HeaderLabel
                className="headerlabel"
                text={translate("तक्रार नियुक्त करा")}
              />
              <hr /> 
              <Formik
              enableReinitialize = {true}
              initialValues={{
                cno: compno || "",
                cdate: complaintData?.DAT_COMPLNT_CMPLREGDATE || "",
                custname: complaintData?.VAR_COMPLNT_CUSTNAME || "",
                phoneno: complaintData?.NUM_COMPLNT_CUSTCNTNO || "",
                ctype: complaintData?.NUM_COMPLNT_CMPLTTYPEID || "",
                cstype: complaintData?.NUM_COMPLNT_CMPLSUBTYPID || "",
                address: address || "",
                complaint: complaintData?.VAR_COMPLNT_COMPLAINT || "",
                ward: ward,
                servicestatus: complaintData?.VAR_COMPLTSTS_NAME || "",
                landmark: "",
                pdf: "",
                remark: "",
                dept: complaintData?.NUM_COMPLNT_DEPTID || "",
                sercalladate: "",
                status: latestStatus?.designationId || "",
                atuser: latestStatus?.assignUserId || "",
                radiobtn3: "CRM"
              }}           
              validationSchema={ValidationSchemas(translate).assignComplaint}
              onSubmit={handleSubmit}>
         {({ setFieldValue,values }) =>{ 
        //  console.log("Formik values:", values);
         
// useEffect(() => {
//   if (!ulbId) return;

//   apiService.get("getWardList_tra", { orgId: ulbId })
//     .then((res) => {
//       const options = res.data.map((ward) => ({
//         label: ward.WARDNAME,
//         value: ward.WARDID,
//       }));
//       setWardOptions(options);

//       // ✅ Only set if `ward` is not already set (i.e., is empty or null)
//       if (!values.ward) {
//         return apiService.get("getDistinctWardId", { ulbId });
//       } else {
//         return null; // skip API call
//       }
//     })
//     .then((distinctRes) => {
//       if (distinctRes && distinctRes?.data?.[0]?.NUM_WARD_ID) {
//         const selectedWardId = distinctRes.data[0].NUM_WARD_ID;
//         setFieldValue("ward", selectedWardId);
//       }
//     })
//     .catch((err) => {
//       console.error("Error fetching ward data:", err);
//     });
// }, [ulbId]);


         return (
          (   <Form className="main-form container-fluid">
            <div className="col">
        <h4> {<>{translate("Complaint Details")} </>} </h4>
      </div>
  <div className="row g-4 mt-2">
    {/* Left side fields */}
    <div className="col-12 col-md-7">
         {/* Complaint No + Date */}
      <div className="mb-3 mb-md-4">
        <Label text={`${translate("Complaint No.")} :`} />
        <div className="row g-2">
          <div className="col-6">
            <Field name="cno" className="form-control" component={InputField} disabled={true}/>
            <ErrorMessage name="cno" component="div" className="text-danger" />
          </div>
          <div className="col-6">
            <Field name="cdate" className="form-control" component={InputField} disabled={true} />
            <ErrorMessage name="cdate" component="div" className="text-danger" />
          </div>
        </div>
      </div>
       {/* Customer's Name */}
       <div className="mb-3 mb-md-4">
        <Label text={`${translate("Customer's Name")} :`} />
        <Field name="custname" component={InputField} disabled/>
        <ErrorMessage name="custname" component="div" className="text-danger" />
      </div>
        {/* Phone No.*/}
      <div className="mb-3 mb-md-4">
        <Label text={`${translate("Phone No.")} :`} />
        <Field name="phoneno" component={InputField} disabled/>
        <ErrorMessage name="phoneno" component="div" className="text-danger" />
      </div>
        {/* Complaint Type */}
        <div className="mb-3 mb-md-4">
        <Label text={`${translate("Complaint Type")} :`} />
        <Field name="ctype" type="dropdown" component={InputField} options={complaintTypeOptions} onChange={handleComplaintTypeChange} disabled={true} />
        <ErrorMessage name="ctype" component="div" className="text-danger" />
      </div>
    </div>

    {/* Right side - Photo Preview */}
    <div className="col-12 col-md-3 d-flex flex-column align-items-center">
    <PhotoPreview image={imgData} />
      <div className="mt-3">
        
    <a href="#" onClick={(e) => { e.preventDefault(); handleDownloadPDF(); }}>
 Preview
</a>

        
    </div></div>
  </div>

  {/* Phone No. & Address + Complaint */}
  <div className="row g-5" >
    <div className="col-12 col-md-6">
      {/* Complaint SubType */}
      <div className="mb-3">
        <Label text={`${translate("Complaint SubType")} :`} />
        <Field name="cstype" type="dropdown" component={InputField} options={complaintSubtypeOptions} disabled={true}/>
        <ErrorMessage name="cstype" component="div" className="text-danger" />
      </div>

      <div className="mb-3">
        <Label text={`${translate("Address")} :`} />
        <Field name="address" component={TextArea} placeholder="XYZ, Vasai" disabled/>
        <ErrorMessage name="address" component="div" className="text-danger" />
      </div>
      <div className="d-flex ved-btn">
      <div className="mb-3 col-8">
        <Label text={`${translate("Ward")} :`} />
        <Field name="ward" type="dropdown" component={InputField} options={wardOptions}  disabled={!isEditable}   lightenOnDisable={true} />
        <ErrorMessage name="ward" component="div" className="text-danger" />
      </div>
      <div className="verify-btn mt-3">
      <SaveButton type="button" text={translate("Edit")} onClick={() => setIsEditable(true)}/>
      </div>
      </div>

    </div>

    <div className="col-11 col-md-5" >
      <Label text={`${translate("Complaint Description")} :`} />
      <Field name="complaint" component={TextArea} disabled/>
      <ErrorMessage name="complaint" component="div" className="text-danger" />
      <div className="mb-3">
        <Label text={`${translate("Service Status")} :`} />
        <Field name="servicestatus" component={InputField} disabled />
        <ErrorMessage name="servicestatus" component="div" className="text-danger" />
      </div>
      <div className="mb-3">
        <Label text={`${translate("Remark")} :`} />
        <Field name="remark" component={InputField}  />
        <ErrorMessage name="remark" component="div" className="text-danger" />
      </div>
    </div>
  </div>

  {/* Reason for Rejection Section */}
  <div className="mt-4">
    <div className="row mb-2" >
      <div className="col">
        <Label text={<>{translate("[Assign the Complaint]")} : <span className="required">*</span></>} />
      </div>
    </div>
    <div className="row g-5" >
      <div className="col-12 col-md-6">
        <Label text={`${translate("Department")} :`} />
        <Field name="dept">
  {({ field, form }) => (
    <InputField
      field={field}
      form={form} // ✅ This gives access to setFieldValue
      type="dropdown"
      options={departmentOptions}
      onChange={handleDepartmentChange}
      placeholder="Select department"
    />
  )}
</Field>

        <ErrorMessage name="dept" component="div" className="text-danger" />
      </div>
      <div className="col-11 col-md-5" >
    <Label text={<>{translate("Service Call Assign Date")} : <span className="required">*</span> </>} />
          <CalendarIcon
          name="sercalladate"
          autoSelectToday={true}
          setSelectedDate={(date) => {
            setFieldValue("sercalladate", date);  // ✅ set to correct form field
          }}
          selectedDate={values.sercalladate}      // ✅ bind correct state
          placeholder="DD/MM/YYYY"
        />
          <ErrorMessage name="sercalladate" component="div" className="text-danger mt-4" />
          </div> </div>
          <div className="row g-5 " >
  <div className="col-12 col-md-6">
  <Label text="Level :" />

  <Field
    name="status"
    type="dropdown"
    component={InputField}
    options={ designationOptions}
    onChange={handleDesignationChange}
  />



  <ErrorMessage name="status" component="div" className="text-danger" />
</div>


      <div className="col-11 col-md-5">
        <Label text={`${translate("Assign to User")} :`} />
        <Field name="atuser" type="dropdown" component={InputField} options={isDesignationSelected ? userbyidOptions : userOptions} />
        <ErrorMessage name="atuser" component="div" className="text-danger" />
      </div>
    </div>
    {(Number(ulbId) === 770 || Number(ulbId) === 1630) && (
  <>
      <div className="radiobutton d-flex flex-column flex-md-row gap-3">
          <Label text={`${translate("Complaint Type")} :`} />
                         <label className="d-flex align-items-center gap-2">
                           <Field type="radio" name="radiobtn3" value="CRM" />
                           {translate("Complaint")}
                         </label>
                         <label className="d-flex align-items-center gap-2">
                           <Field type="radio" name="radiobtn3" value="INFO" />
                           {translate("Demand")}
                         </label>
                       </div>
        <ErrorMessage name="radiobtn3" component="div" className="text-danger" />
        </> 
    )}
      {["WA", "CL"].includes(complaintData?.VAR_COMPLNT_CURRENTSTATUS) && (
    <p style={{ color: "red", marginTop: "6px" }}>
      Complaint Already Assigned to User
    </p>
  )}
  </div>

  {/* Buttons */}
  <div className="button-group">
    <SaveButton type="submit" text={translate("Save")} />
    <SaveButton type="button" text={translate("Cancel")} to="/Transactions/FrmAssignComplaintList"/>
      </div>
</Form>))}}
</Formik>
              </div>
        </div>
  )
}

export default FrmAssignComplaintMst;