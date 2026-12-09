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
import Table from '../../../../Components/Table/Table';
import { useAuth } from '../../../../Context/AuthContext';
import { useNavigate } from 'react-router-dom';
import GetIPAddress from '../../../../utils/ipHelper';
import config from '../../../../utils/config';

const FrmUserAssignConfig = () => {
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
        const navigate=useNavigate();
          const { translate } = useLanguage();
          const { user } = useAuth(); 
          const ulbId = user?.ulbId;
          const userId=user?.userId;

          const [departments, setDepartments] = useState([]);
          const [designations, setDesignations] = useState([]);
          const [users, setUsers] = useState([]);

          useEffect(() => {
            const fetchDepartments = async () => {
              try {
                const response = await fetch(`${API_BASE_URL}/getDepartmentsByULB_t?OrgId=${ulbId}`);
                const data = await response.json();
                if (Array.isArray(data)) {
                  const formatted = data.map((dept) => ({
                    label: dept.DEPTNAME,
                    value: dept.DEPTID,
                  }));
                  setDepartments(formatted);
                } else {
                  console.error("Invalid department data format");
                }
              } catch (error) {
                console.error("Error fetching departments:", error);
              }
            };
          
            fetchDepartments();
          }, [ulbId]);     
          
          const fetchDesignations = async (deptId) => {
            try {
              const response = await fetch(
                `${API_BASE_URL}/getDesignationsByDept?OrgId=${ulbId}&DepartmentId=${deptId}`
              );
              const data = await response.json();
              const formatted = data.map((d) => ({
                label: d.VAR_DESIGANTION_ENGNAME,
                value: d.NUM_DESIGANTION_ID,
              }));
              setDesignations(formatted);
            } catch (error) {
              console.error("Error fetching designations:", error);
              setDesignations([]);
            }
          };

          const fetchUsers = async (deptId, desigId) => {
            if (!deptId || !desigId) return;
          
            try {
              const response = await fetch(
                `${API_BASE_URL}/getUsersByDeptAndDesig?OrgId=${ulbId}&DepartmentId=${deptId}&DesignationId=${desigId}`
              );
              const data = await response.json();
              const formatted = data.map((u) => ({
                label: u.USER_USERNAME,
                value: u.USERID,
              }));
              setUsers(formatted);
            } catch (error) {
              console.error("Error fetching users:", error);
              setUsers([]);
            }
          };
          
          const handleSubmit = async (values, { setSubmitting, resetForm }) => {
            try {
              const ip = await GetIPAddress();
              const payload = {
                in_userId: userId,
                in_id: 0,
                in_mode: "1",
                in_ulbid: ulbId,
                in_deptid: parseInt(values.department),
                in_desigid: parseInt(values.designation),
                in_usersid: values.user,
                in_ipaddr: ip,
                in_source: config.source,
              };
        // console.log("payload",payload);
              const response = await fetch(`${API_BASE_URL}/aomcm_userassignconfig_ins`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
              });
        
              const data = await response.json();
        
              if (data.OUT_ERRORCODE === 0) {
                alert("Configuration saved successfully!");
                resetForm();
              } else {
                alert(` ${data.OUT_ERRORMSG}`);
                resetForm();
              }
            } catch (error) {
              console.error("Submit error:", error);
              alert("Submission failed.");
            } finally {
              setSubmitting(false);
            }
          };
        
  return (
    <div >
    <Header />
    <Navbar />
    <div className="form-container">
      <HeaderLabel
        className="headerlabel"
        text={translate("User Assign Configuration")}
      />
      <hr /> 
      <Formik initialValues={{department:"",designation:"",user:""}}           
            validationSchema={ValidationSchemas(translate).userassignconfig}
            onSubmit={handleSubmit}>
               {({ setFieldValue,values }) => (
            <Form className="main-form">
                <div className='row'>
                <div className='col'>
              <Label
                className="label1"
                text={
                  <>
                    <span>{translate("Department")} :</span>
                    <span className="required"> *</span>
                  </>
                }
              />
                <Field
                  name="department"
                  component={InputField}
                  type="dropdown"
                  options={departments} onChange={(e) => {
                    const selectedValue = e.target.value;
                    setFieldValue("department", selectedValue);
                    setFieldValue("designation", ""); // reset designation
                    fetchDesignations(selectedValue);
                  }}
                />
                <ErrorMessage
                  name="department"
                  component="div"
                  className="text-danger"
                /></div>
                 <div className='col'>
              <Label
                className="label1"
                text={
                  <>
                    <span>{translate("Designation")} :</span>
                    <span className="required"> *</span>
                  </>
                }
              />
                <Field
                  name="designation"
                  component={InputField}
                  type="dropdown"
                  options={designations} onChange={(e) => {
                    const designationId = e.target.value;
                    setFieldValue("designation", designationId);
                    const deptId = values.department;
                    fetchUsers(deptId, designationId);
                    setFieldValue("user", ""); // reset user
                  }}
                />
                <ErrorMessage
                  name="designation"
                  component="div"
                  className="text-danger"
                /></div>
                 <div className='col'>
              <Label
                className="label1"
                text={
                  <>
                    <span>{translate("User")} :</span>
                    <span className="required"> *</span>
                  </>
                }
              />
                <Field
                  name="user"
                  component={InputField}
                  type="dropdown"
                  options={users}
                />
                <ErrorMessage
                  name="user"
                  component="div"
                  className="text-danger"
                /></div>
              </div>
       
                    <div className="button-group">
                <SaveButton type="submit"  text={translate("Submit")} />
          </div> 
            </Form>)}</Formik>
      </div>
      
    </div>
  )
}

export default FrmUserAssignConfig
