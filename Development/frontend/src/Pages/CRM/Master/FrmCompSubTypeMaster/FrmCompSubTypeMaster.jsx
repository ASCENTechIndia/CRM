import React, { useState, useEffect } from "react";
import Label from "../../../../Components/Label/Label";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import { useLanguage } from "../../../../Context/LanguageProvider";
import InputField from "../../../../Components/InputField/InputField";
import { Formik, Form, Field, ErrorMessage } from "formik";
import Table from "../../../../Components/Table/Table";
import { ValidationSchemas } from "../../../../HOC/Validation/Validation";
import { useAuth } from "../../../../Context/AuthContext";
import { useLocation, useSearchParams,useNavigate  } from "react-router-dom";
import { useLoader } from "../../../../Context/LoaderContext";
import { inputHandlers } from "../../../../HOC/Validation/InputValidations";
import GetIPAddress from "../../../../utils/ipHelper";
import config from "../../../../utils/config";


const FrmCompSubTypeMaster = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const navigate = useNavigate();
  const { setLoading } = useLoader();
        const { translate } = useLanguage();
           const { user } = useAuth(); 
              const ulbId = user?.ulbId;
              const userId= user?.userId;
              const location = useLocation();
              const [searchParams] = useSearchParams();
              const id = location.state?.id;
              const mode = searchParams.get("mode");
              const [departments, setDepartments] = useState([]);
              const [complaintTypes, setComplaintTypes] = useState([]);
              const [initialValues, setInitialValues] = useState({
                department: "",
                ctype: "",
                stype: "",
                smtype: "",
                l1: "",
                l2: "",
                l3: "",
                aStatus: false
              });
        useEffect(() => {
                if (mode === "2" && id) {
                  fetch(`${API_BASE_URL}/getComplaintSubTypeDetails?ulbId=${ulbId}&complaintSubTypeId=${id}`)
                    .then(res => res.json())
                    .then(data => {
                      const entry = data[0];
                    
                      setInitialValues({
                        department: entry.DEPARTMENTID || "",
                        ctype: entry.COMPTYPEID || "",
                        stype: entry.COMPSUBTYPE || "",
                        smtype: entry.COMPSUBTYPEMAR || "",
                        l1: entry.LEVEL1 || "",
                        l2: entry.LEVEL2 || "",
                        l3: entry.LEVEL3 || "",
                        aStatus: entry.ISACTIVE === "Y"
                      });
                      if (entry.DEPARTMENTID) {
                        fetchComplaintTypes(entry.DEPARTMENTID);
                      }
                   
                    })
                    .catch(err => console.error("Error loading complaint subtype details:", err));
                }
              }, [mode, id, API_BASE_URL, ulbId]);
                
      useEffect(() => {
          fetch(`${API_BASE_URL}/getDepartments?ulbId=${ulbId}`)
            .then((res) => res.json())
            .then((data) => {
              const mappedDepartments = data.map((item) => ({
                label: item.DEPTNAME,
                value: item.DEPTID,
              }));
              setDepartments(mappedDepartments);
            })
            .catch((err) => {
              console.error('Error fetching departments:', err);
            });
        }, []);     
        const fetchComplaintTypes = async (deptId) => {
          try {
            const res = await fetch(`${API_BASE_URL}/getComplaintTypes_subtypemaster?ulbId=${ulbId}&departmentId=${deptId}`);
            const data = await res.json();
            const mapped = data.map(item => ({
              label: item.VAR_COMPLNTTYP_TYPE,
              value: item.NUM_COMPLNTTYP_ID
            }));
            setComplaintTypes(mapped);
          } catch (err) {
            console.error("Error fetching complaint types:", err);
          }
        }; 
      
    const handleSubmit = async (values, { setSubmitting, resetForm }) => {
      setLoading(true);
      const ip = await GetIPAddress();
          const payload = {
            in_UserId:userId,
            in_Mode: Number(mode) ,
            in_CmplCmpltTypeID: parseInt(values.ctype),
            in_CmplSubTypID:mode==2? parseInt(id): 0,
            in_CmplSubTyp: values.stype,
            in_CmplSubTypMar: values.smtype,
            in_flag: values.aStatus ? "Y" : "N",
            in_level1: parseInt(values.l1),
            in_level2: parseInt(values.l2),
            in_level3: parseInt(values.l3),
            In_orgid: Number(ulbId),
            in_ipaddr: ip,
            in_source: config.source
          
          };
    
          try {
            const res = await fetch(`${API_BASE_URL}/aomcm_complaintsub_ins`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });
        
            const data = await res.json();
        
            if (data.OUT_ERRORCODE === 9999 || data.OUT_ERRORCODE === 110) {
              alert(data.OUT_ERRORMSG);
              navigate("/Masters/FrmCompSubTypeMasterList");
            }
          } catch (error) {
            console.error("Submission error:", error);
            alert("An error occurred while submitting the form.");
          } finally {
            setSubmitting(false);
            setLoading(false);

          }
        };
               
  return (
    <div className="main">
    <Header />
    <Navbar />
    <div className="form-container">
      <HeaderLabel text={translate("तक्रारीचा उपप्रकार")} className="header-label" />
      <hr />
      <Formik 
initialValues={initialValues}
enableReinitialize
        validationSchema={ValidationSchemas(translate).compstypemast}
        onSubmit={handleSubmit}>
                       {({ setFieldValue }) => (
 <Form className="main-form">
            <div className="row">
              <div className="col">
                <Label text={<> {translate("Department")} : <span className="required">*</span></>} />
                <Field name="department" type="dropdown"  options={departments} component={InputField} disabled={mode === "2"} className="form-control"  onChange={async (e) => {
                    const { value } = e.target;
                    setFieldValue('department', value);
                    fetchComplaintTypes(value); // Fetch complaint types based on selected department
                  }}/>
                <ErrorMessage name="department" component="div" className="text-danger" />
              </div>
              <div className="col">
                <Label text={<> {translate("Complaint Type")} : <span className="required">*</span></>} />
                <Field name="ctype" type="dropdown" options={complaintTypes} component={InputField} disabled={mode === "2"} className="form-control" />
                <ErrorMessage name="ctype" component="div" className="text-danger" />
              </div>
            </div>
            <div className="row">
            <div className="col">
                <Label text={<> {translate("Complaint Subtype")} : <span className="required">*</span></>} />
                <Field name="stype" component={InputField} className="form-control" />
                <ErrorMessage name="stype" component="div" className="text-danger" />
              </div>
              <div className="col">
                <Label text={<> {translate("Complaint SubType(Marathi)")} : <span className="required">*</span></>} />
                <Field name="smtype"  component={InputField} className="form-control" />
                <ErrorMessage name="smtype" component="div" className="text-danger" />
              </div>
            </div>
            <div className="row">
              <div className="col">
                <Label text={<> {translate("Level 1")} : <span className="required">*</span></>} />
                <Field name="l1" component={InputField} className="form-control" restrictInput={inputHandlers.integer}/>
                <ErrorMessage name="l1" component="div" className="text-danger" />
              </div>
              <div className="col">
                <Label text={<> {translate("Level 2")} : <span className="required">*</span></>} />
                <Field name="l2" component={InputField} className="form-control" restrictInput={inputHandlers.integer}/>
                <ErrorMessage name="l2" component="div" className="text-danger" />
              </div>
            </div>
            <div className="row">
            <div className="col">
                <Label text={<> {translate("Level 3")} : <span className="required">*</span></>} />
                <Field name="l3" component={InputField} className="form-control" restrictInput={inputHandlers.integer} />
                <ErrorMessage name="l3" component="div" className="text-danger" />
              </div>
              <div className="col d-flex align-items-center">
            <Label className="me-2 mb-0" text={<>{translate("Active Status")} : <span className="required">*</span></>} />
            <Field
              type="checkbox"
              name="aStatus"
              className="form-check-input"
              style={{ border: "1px solid #000" }}
            />
            <ErrorMessage name="aStatus" component="div" className="text-danger" />
          </div>
            </div>
          
            <div className="button-group">
          <SaveButton type="submit" text={mode === '2' ? translate("Update") : translate("Submit")} />
            </div>
          </Form>)}</Formik></div>
      
    </div>
  )
}

export default FrmCompSubTypeMaster
