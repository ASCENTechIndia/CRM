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
import axios from "axios";
import config from "../../../../utils/config";
import { useLocation,useSearchParams, useNavigate  } from "react-router";
import { useLoader } from "../../../../Context/LoaderContext";
import GetIPAddress from "../../../../utils/ipHelper";


const FrmComplaintTypeMaster = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const { translate } = useLanguage();
  const { setLoading } = useLoader();
  const { user } = useAuth();
  const navigate = useNavigate();
  const userId = user?.userId;
  const ulbId = user?.ulbId;
  const [departments, setDepartments] = useState([]);
  const location = useLocation();
  const COMPLAINTID = location.state?.COMPLAINTID;
  const [searchParams] = useSearchParams();
  const mode = Number(searchParams.get("mode")) || 1; 
  const [initialValues, setInitialValues] = useState({
    dept: '',
    ctype: '',
    ctypemar: '',
    ctypecode: '',
    aStatus: false,
  });

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/getDepartmentsByULB?ulbId=${ulbId}`);
        setDepartments(response.data);
      } catch (error) {
        console.error("Error fetching departments", error);
      }
    };

    fetchDepartments();
  }, [ulbId]);
console.log("mode", mode)
  useEffect(() => {
    if (mode === 2 && COMPLAINTID) {
      const fetchComplaintData = async () => {
        try {
          const response = await axios.get(`${API_BASE_URL}/getComplaintTypeById`, {
            params: {
              ulbId: ulbId,
              complaintTypeId: COMPLAINTID, 
            },
          });
          console.log("API Response:", response.data); 
          const complaintData = response.data[0];
  
          setInitialValues({
            dept: complaintData.DEPARTMENTID,
            ctype: complaintData.COMPLAINT_TYPE,
            ctypemar: complaintData.COMPLAINTTYPEMAR,
            ctypecode: complaintData.VAR_COMPLNTTYP_CODE,
            aStatus: complaintData.ISACTIVE === "Y", 
          });
        } catch (error) {
          console.error("Error fetching complaint type:", error);
        }
      };
  
      fetchComplaintData();
    }
  }, [mode,COMPLAINTID]);

  return (
    <div className="main">
      <Header />
      <Navbar />
      <div className="form-container">
        <HeaderLabel text={translate("तक्रार प्रकार मास्टर")} className="header-label" />
        <hr />
        <Formik 
          initialValues={initialValues} 
          enableReinitialize={true}
          validationSchema={ValidationSchemas(translate).complainttypemaster}
          onSubmit={async (values, { resetForm }) => {
            setLoading(true);
            const ip = await GetIPAddress();
            const payload = {
              in_UserId: userId,                          
              in_Mode: mode ,                                 
              in_deptId: String(values.dept),                            
              in_complainttypeID:   mode === 2 ? Number(COMPLAINTID) : null,                       
              in_complainttypeName: values.ctype,         
              in_complainttypeMarName: values.ctypemar,   
              in_complainttypeCode: values.ctypecode,     
              in_Flag: values.aStatus ? "Y" : "N",      
              In_orgid: Number(ulbId),                            
              in_ipaddr: ip,                  
              in_source: config.source,               
            };
            console.log("Payload:", payload);

            try {
              const response = await axios.post(`${API_BASE_URL}/aomcm_complainttpe_ins`, payload);
              console.log("Response from API:", response); 

              if (response.data.OUT_ERRORCODE === 9999) {
                alert("New record inserted successfully!");
                resetForm(); 
                navigate("/Masters/FrmComplaintTypeMasterList")
              } else if (response.data.OUT_ERRORCODE === 110 && mode === 2) {
                alert("Complaint updated successfully!");
                resetForm();
                navigate("/Masters/FrmComplaintTypeMasterList")
              } else {
                alert(`Error: ${response.data.OUT_ERRORMSG}`);
              }
            } catch (error) {
              console.error("Error inserting complaint type:", error);
              alert("Something went wrong while inserting complaint type.");
            }finally{
              setLoading(false);
            }
          }}
        >

          <Form className="main-form">
            <div className="row">
              <div className="col">
                <Label text={<> {translate("Department")} : <span className="required">*</span></>} />
                <Field name="dept"   disabled={mode === 2}
                 component={InputField}  type="dropdown" className="form-control" 
                  options={departments.map((dept) => ({
                    value: dept.DEPTID,
                    label: dept.DEPTNAME,
                  }))}/>
                <ErrorMessage name="dept" component="div" className="text-danger" />
              </div>
              <div className="col">
                <Label text={<> {translate("Complaint Type")} : <span className="required">*</span></>} />
                <Field name="ctype" component={InputField} className="form-control" />
                <ErrorMessage name="ctype" component="div" className="text-danger" />
              </div>
            </div>

            <div className="row">
              <div className="col">
                <Label text={<> {translate("Complaint Type (Marathi)")} : <span className="required">*</span></>} />
                <Field name="ctypemar" component={InputField} className="form-control" />
                <ErrorMessage name="ctypemar" component="div" className="text-danger" />
              </div>
              <div className="col">
                <Label text={<> {translate("Complaint Type (Code)")} : <span className="required">*</span></>} />
                <Field name="ctypecode" component={InputField} className="form-control" />
                <ErrorMessage name="ctypecode" component="div" className="text-danger" />
              </div>
            </div>

            <div className="row mb-3 align-items-center">
          <div className="col-auto">
            <Label className="form-label mb-0"
              text={<> {translate("Active Status")} : <span className="required">*</span></> }/>  </div>
          <div className="col-auto">
            <Field
              type="checkbox"
              name="aStatus"
              className="form-check-input mt-2"
              style={{border:" 1px solid #000"  }} 
            />
          </div>
        </div>

            <div className="button-group">
              <SaveButton type="submit" text={mode === 2 ? translate("Update") : translate("Submit")}/>
            </div>
          </Form>
        </Formik>
      </div>
    </div>
  );
};

export default FrmComplaintTypeMaster;