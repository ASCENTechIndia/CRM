import React,{useState,useEffect} from 'react'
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
import "./FrmComEntryMst.css"
import { useAuth } from '../../../../Context/AuthContext';
import axios from 'axios';
import UploadImg from '../../../../Components/uploadImg/uploadImg';
import { FileText } from "lucide-react";
import defaultDocImg from "../../../../../src/assets/defaultDocImg.png";
import { inputHandlers } from "../../../../HOC/Validation/InputValidations";
import { useLoader } from "../../../../Context/LoaderContext";
import GetIPAddress from '../../../../utils/ipHelper';
import config from '../../../../utils/config';

const FrmComEntryMst = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const [selectedDepartmentId, setSelectedDepartmentId] = useState('');
      const { translate } = useLanguage();
      const [uploadedFile, setUploadedFile] = useState(null);
    const { user } = useAuth(); 
    const userId = user?.userId;
    const ulbId = user?.ulbId;
         const { setLoading } = useLoader();
    const [uploadImgKey, setUploadImgKey] = useState(0);
    const [wards, setWards] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [complaintTypes, setComplaintTypes] = useState([]);
    const [subtypes, setSubtypes] = useState([]);
    const[selectedComplaintId, setSelectedComplaintId] = useState([]);
    const [sources, setSources] = useState([]);
    const [showMunicipalCorporationField, setShowMunicipalCorporationField] = useState(false);

    async function compressPdf(file) {
      const existingPdfBytes = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(existingPdfBytes);
    
      // Perform compression or optimizations on PDF content (e.g., reducing font size, image optimization)
      const pages = pdfDoc.getPages();
      pages.forEach(page => {
        page.setFontSize(10);  // Example of reducing font size for compression
      });
    
      const pdfBytes = await pdfDoc.save();
      return Buffer.from(pdfBytes).toString('base64');
    }
    
    useEffect(() => {
      const urlParams = new URLSearchParams(window.location.search);
      const ulbId = urlParams.get('ulbId'); 
  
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
    if(!ulbId) return ;
  const fetchData = async () => {
    try {
      const wardResponse = await axios.get(`${API_BASE_URL}/fetchWardsByUlbId`, {
        params: { ulbId }
      });
      const mappedWards = wardResponse.data.map(item => ({
        label: item.VAR_WARD_NAME,
        value: item.NUM_WARD_ID
      }));
      setWards(mappedWards);
    } catch (err) {
      console.error("Error fetching wards:", err);
    }

    try {
      const deptResponse = await axios.get(`${API_BASE_URL}/fetchDepartmentsByUlbId`, {
        params: { ulbId }
      });
      const mappedDepartments = deptResponse.data.map(item => ({
        label: item.DEPTNAME,
        value: item.DEPTID
      }));
      setDepartments(mappedDepartments);
    } catch (err) {
      console.error("Error fetching departments:", err);
    }

    try {
      const sourceResponse = await axios.get(`${API_BASE_URL}/fetchSourceMaster`);
      const mappedSources = sourceResponse.data.map(item => ({
        label: item.VAR_SOURCEMST_SOURCE,
        value: item.VAR_SOURCEMST_CODE
      }));
      setSources(mappedSources);
    } catch (err) {
      console.error("Error fetching source master:", err);
    }
  };

  if (ulbId) {
    fetchData();
  }
}, [ulbId]);
          
      const fetchComplaintTypes = async (departmentId) => {
        try {
          const response = await axios.get(
            `${API_BASE_URL}/fetchComplaintTypes?ulbId=${ulbId}&departmentId=${departmentId}`
          );
          const mappedComplaintTypes = response.data.map((type) => ({
            label: type.VAR_COMPLNTTYP_TYPE, 
            value: type.NUM_COMPLNTTYP_ID,
          }));
          setComplaintTypes(mappedComplaintTypes); 
        } catch (error) {
          console.error('Error fetching complaint types:', error);
        }
      };

      
   const fetchSubtypes = async (ulbId, complaintTypeId) => {
  // ✅ Prevent API call if required parameters are missing
  if (!ulbId || !complaintTypeId) return;

  try {
    const response = await axios.get(`${API_BASE_URL}/fetchComplaintSubTypes`, {
      params: { ulbId, complaintTypeId },
    });

    // ✅ Safely map response data
    const subtypesData = response?.data || [];
    const mappedSubtypes = subtypesData.map((type) => ({
      label: type?.VAR_COMPLSUBTYPE_SUBTUPE || "Unknown",
      value: type?.NUM_COMPLSUBTYPE_ID,
    }));

    setSubtypes(mappedSubtypes);
  } catch (error) {
    console.error("🚨 Failed to fetch complaint subtypes:", error?.message || error);
    setSubtypes([]); // fallback to empty
  }
};



        useEffect(() => {
          if (selectedDepartmentId) {
            fetchComplaintTypes(selectedDepartmentId); 
          }
        }, [selectedDepartmentId, ulbId]);

        const handleDepartmentChange = (e) => {
          const { value } = e.target;
          setSelectedDepartmentId(value); 
        };
        const handleComplainttypeChange = (e) => {
          const { value } = e.target;
          setSelectedComplaintId(value);
        }
  useEffect(() => {
  console.log("📦 Calling fetchSubtypes with:", { ulbId, selectedComplaintId });

  if (selectedComplaintId && ulbId) {
    fetchSubtypes(ulbId, selectedComplaintId);
  } else {
    console.warn("⚠️ fetchSubtypes skipped due to missing values", { ulbId, selectedComplaintId });
  }
}, [selectedComplaintId, ulbId]);

        const today = new Date();
        const formattedDate = today.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric"
        }).replace(/ /g, "-");

        
const resetAllStates = () => {
  setUploadedFile(null);
  setUploadImgKey(prev => prev + 1);
};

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
              initialValues={{department:"",ctype:"",stype:"",ward:"",cname:"",email:"",mobileno:"",address:"",complaint:"",source:"",landmark:"",pdf:null,photo:null}}           
              validationSchema={ValidationSchemas(translate).compentry}
  //               validate={(values) => {
  //   console.log("Formik values during validation:", values);
  //   return {}; // You must return an empty object or errors to satisfy Formik
  // }}
              onSubmit={async (values, { resetForm }) => {
                setLoading(true)
                try {
                  const ip = await GetIPAddress();
                  const payload = {
                    in_UserId: userId,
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
                     in_Location : "",
                    in_longitude: "",
                    in_latitude: "",
                    in_complPlace: "OFFSITE",
                    in_sourcid: values.source,
                    In_orgid: Number(ulbId),
                    in_ipaddr:ip,
                    in_source: config.source,
                    in_propno: "",
                    in_citizntype: null,
                    in_pincode: null
                  };
                  console.log("Paylooo", payload);
console.log("✅ Final submitted source:", values.source);

                  const response = await axios.post(`${API_BASE_URL}/aomcm_complaintmaster_ins`, payload);
                  if (response.data?.OUT_ERRORMSG === "-100") {
                    const out_uniqueId = response.data.OUT_UNIQUEID;
                    alert(out_uniqueId);
                    if (!out_uniqueId || typeof out_uniqueId !== 'string') {
                      alert("Complaint registered, but no complaint ID was returned.");
                      return;
                    }
                  
                     // Looks for something like CMP250500085
                    const complaintId = response.data.OUT_ERRORCODE; 
                    console.log("compid",complaintId);
                    if (complaintId && uploadedFile instanceof File) {
                      try {
                        const base64Image = uploadedFile && await new Promise((resolve, reject) => {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            resolve(reader.result.split(',')[1]);  // Only the Base64 string
                          };
                          reader.onerror = reject;
                          reader.readAsDataURL(uploadedFile);
                        });
                        
                        console.log("Base64 Image:", base64Image);  // Log to check
                        
                        // Now send the image
                     const formData = new FormData();
formData.append("compId", complaintId);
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
                        console.log("Image upload response:", imageUploadRes.data);
                        // alert(imageUploadRes.data.message);  // Show success message
                       
                      } catch (imageErr) {
                        console.error("Image upload failed", imageErr);
                        // alert("Complaint registered but image upload failed.");
                      }
                    }
                    const match = out_uniqueId.match(/CMP\d+/); 
                    const complaintIdforpdf = match ? match[0] : null;

                    if (complaintIdforpdf && values.pdf instanceof File) {  // Updated field name
                      try {
                        const base64PDF = await new Promise((resolve, reject) => {
                          const reader = new FileReader();
                          reader.onloadend = () => resolve(reader.result.split(',')[1]);
                          reader.onerror = reject;
                          reader.readAsDataURL(values.pdf); // Updated here too
                        });
                        console.log("Base64 PDF starts with:", base64PDF?.substring(0, 30));
                        const formData = new FormData();
formData.append('compId', complaintIdforpdf);
formData.append('pdfFile', values.pdf);
                        const pdfUploadRes = await axios.post(`${API_BASE_URL}/updateComplaintPDF_t`, formData, {
  headers: {
    'Content-Type': 'multipart/form-data'
  },
});
                        console.log("PDF upload response:", pdfUploadRes.data);
                        // alert(pdfUploadRes.data.message);
                      } catch (pdfErr) {
                        console.error("PDF upload failed", pdfErr);
                        // alert("Complaint registered but PDF upload failed.");
                      }
                    }
                    resetForm();
                    resetAllStates();
                  } else {
                    console.error("API Error Message:", response.data?.OUT_ERRORMSG);
                    alert("Complaint not submitted. Server responded with: " + response.data?.OUT_ERRORMSG);
                  }
                } catch (error) {
                  console.error("Submission failed:", error);
                  alert("Server error occurred.");
                }finally{
                  setLoading(false)
                }
              }}             
              >
                         {({ values, handleSubmit, setFieldValue,errors,touched }) => ( 
                          <Form onSubmit={handleSubmit}>
                <div className="row">
             
                  </div>
                <div className="row">
                <div className="col">
                    <Label text={<> {translate("Department")} : <span className="required">*</span></>}/>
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
                      /></div>
                       <div className="col">
                    <Label text={<> {translate("Complaint Type")} :<span className="required"> *</span></>}/>
                  <Field name="ctype"
                        type="dropdown"
                        options={complaintTypes}
                        component={InputField}
                        onChange={handleComplainttypeChange}
                      />
                      <ErrorMessage
                        name="ctype"
                        component="div"
                        className="text-danger"
                      /></div>
                   <div className="col">
                    <Label text={<>{translate("Complaint Sub Type ")} : <span className="required">*</span></>} />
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
                      /></div>
                  </div>
                  <div className="row">
                  <div className="col">
                    <Label text={<> {translate("Ward")} : <span className="required">*</span></>} />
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
                      /></div>
                       <div className="col">
                    <Label text={<>{translate("Citizen's Name")} : <span className="required">*</span></>} />
                  <Field
                        name="cname"
                        component={InputField}
                      />
                      <ErrorMessage
                        name="cname"
                        component="div"
                        className="text-danger"
                      /></div>
                   <div className="col">
                    <Label text={<>{translate("Email")} :  </>} />
                  <Field
                        name="email"
                        component={InputField}
                      />
                      <ErrorMessage
                        name="email"
                        component="div"
                        className="text-danger"
                      /></div>
                  </div>
                  <div className="row">
                    <div className="col">
                    <Label text={<>{translate("Mobile No.")} :  <span className="required">*</span></>} />
                  <Field
                        name="mobileno"
                        component={InputField}
                        restrictInput={inputHandlers.phone}
                      />
                      <ErrorMessage
                        name="mobileno"
                        component="div"
                        className="text-danger"
                      /></div>
                       <div className="col">
                    <Label text={<>{translate("Address")} : <span className="required">*</span></>} />
                    <Field
                      name="address"
                      component={TextArea}
                      placeholder="XYZ, Vasai" 
                    />
                      <ErrorMessage
                        name="address"
                        component="div"
                        className="text-danger"
                      /></div>
                 <div className="col">
                    <Label text={<> {translate("Complaint")} : <span className="required">*</span></>} />
                    <Field
                      name="complaint"
                      component={TextArea}
                      placeholder="Enter here" 
                    />
                      <ErrorMessage
                        name="complaint"
                        component="div"
                        className="text-danger"
                      /></div>
                  </div>
        
                  <div className="row">
                    <div className="col">
                    <Label text={<> {translate("Source")} : <span className="required">*</span></>} />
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
                      /></div>
                      <div className="col">
                    <Label text={<>{translate("PDF")} : </>} />
                    <FileUpload
                    key={uploadImgKey + "-pdf"}
            name="pdf"
            onFileUpload={(file) => {
              console.log("Uploading file:", file);  
              setFieldValue("upletter", file);  
            }}
            multiple={false}
            onDelete={() => setFieldValue("pdf", null)}
          />
      
                      </div>
                       <div className="col">
                    <Label text={<>{translate("Landmark")} :</>} />
                    <Field
                      name="landmark"
                      component={InputField} 
                    />
                      <ErrorMessage
                        name="landmark"
                        component="div"
                        className="text-danger"
                      /></div>
                 
                  </div>            
                  <div className="img-row">
        <Label className="img-label" text={<>{translate("Add Photo")} : </>} />
       <UploadImg
      disabled={false}
      icon={FileText}
      key={uploadImgKey}
       name="photo"  
      buttonLabel="Choose File"
      onFileUpload={(file) => setUploadedFile(file)}
    />
</div>
{/* <ErrorMessage name="photo" component="div" className="text-danger"/> */}
                  <div className="button-group">
                    <SaveButton type="submit" text={translate("Submit")} />
              </div>
                    </Form>)}</Formik>
              </div>
        </div>
  )
}

export default FrmComEntryMst;