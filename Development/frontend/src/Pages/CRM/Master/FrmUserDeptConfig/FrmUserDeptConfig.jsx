import React,{useState,useEffect} from 'react'
import axios from 'axios';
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

const FrmUserDeptConfig = () => {
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
        const navigate=useNavigate();
          const { translate } = useLanguage();
          const { user } = useAuth(); 
        //   const ulbId = user?.ulbId;
          const [ulbs, setUlbs] = useState([]);
          const [users, setUsers] = useState([]);
          const [departments, setDepartments] = useState([]);


useEffect(() => {
            const fetchUlbs = async () => {
              try {
                const response = await fetch(`${API_BASE_URL}/getCorporations`);
                const data = await response.json();
                const formatted = data.map((item) => ({
                  label: item.CORPORATIONNAME,
                  value: item.CORPORATIONID,
                }));
                setUlbs(formatted);
              } catch (error) {
                console.error("Failed to fetch ULBs", error);
              }
            };
          
            fetchUlbs();
          }, []);
          const fetchUsersByUlb = async (ulbid, setFieldValue) => {
            try {
              const response = await fetch(`${API_BASE_URL}/getUserList?ulbId=${ulbid}`);
              const data = await response.json();
              const formattedUsers = data.map((item) => ({
                label: item.USER_USERNAME,
                value: item.USERID,
              }));
              setUsers(formattedUsers);
              setFieldValue('user', ''); // Clear user if ULB changes
            } catch (err) {
              console.error("Error fetching users:", err);
              setUsers([]);
            }
          };
          useEffect(() => {
            const fetchDepartments = async () => {
              try {
                const res = await axios.get(`${API_BASE_URL}/getDepartmentsdept`);
                const dataWithCheck = res.data.map((d) => ({
                  department: d.DEPTNAME,
                  deptId: d.DEPTID,
                  checked: false,
                }));
                setDepartments(dataWithCheck);
                console.log("depart",dataWithCheck)
              } catch (err) {
                console.error("Error fetching departments:", err);
              }
            };
        
            fetchDepartments();
          }, []);
        
          // Handle single checkbox change
          const handleCheckboxChange = (index, key, value) => {
            const updated = [...departments];
            updated[index][key] = value;
            setDepartments(updated);
          };
        
          // Handle "Select All"
          const handleSelectAllChange = (isChecked) => {
            const updated = departments.map((dept) => ({
              ...dept,
              checked: isChecked,
            }));
            setDepartments(updated);
          };
          const handleSubmit = async (values, departments,resetForm) => {
            try {
              const selectedDeptIds = departments
                .filter((d) => d.checked)
                .map((d) => d.deptId)
                .join("#");
              const ip = await GetIPAddress();
              const payload = {
                in_userid: values.user,
                in_str: selectedDeptIds,
                in_orgid: values.ulbname,
                in_ipaddress: ip,
                in_source: config.source,
              };
          
              const res = await axios.post(
                `${API_BASE_URL}/aomcm_usercrmdeptConfig_ins`,
                payload
              );
          
              if (res.data.OUT_ERRORCODE === 9999) {
                alert(res.data.OUT_ERRORMSG);
                resetForm();
              } else {
                alert(`Error: ${res.data.OUT_ERRORMSG}`);
              }
            } catch (err) {
              console.error("Submission failed", err);
              alert("Failed to submit configuration.");
            }
          };
          const fetchUserSelectedDepartments = async (userId, setDepartments, allDepartments) => {
            try {
              const res = await axios.get(`${API_BASE_URL}/getUserDeptDetails?userId=${userId}`);
              const selectedDeptIds = res.data.map(item => item.NUM_CRMUSERDEPT_DEPTID);
          
              const updatedDepartments = allDepartments.map(dept => ({
                ...dept,
                checked: selectedDeptIds.includes(dept.deptId)
              }));
          
              setDepartments(updatedDepartments);
            } catch (err) {
              console.error("Failed to fetch user's department configuration", err);
            }
          };
                  
  return (
    <div >
    <Header />
    <Navbar />
    <div className="form-container">
      <HeaderLabel
        className="headerlabel"
        text={translate("User Dept Wise Config")}
      />
      <hr /> 
      <Formik initialValues={{ulbname:"",user:""}}           
            validationSchema={ValidationSchemas(translate).userdeptconfig}
            onSubmit={(values,{resetForm}) => handleSubmit(values, departments,resetForm)}>
               {({ setFieldValue, values  }) => (
            <Form className="main-form">
                <div className='row g-3'>
                <div className='col-12 col-md-6'>
              <Label
                className="label1"
                text={
                  <>
                    <span>{translate("ULB Name")} :</span>
                    <span className="required"> *</span>
                  </>
                }
              />
                <Field
                  name="ulbname"
                  component={InputField}
                  type="dropdown"
                  options={ulbs}
                  onChange={(e) => {
                    const ulbid = e.target.value;
                    setFieldValue('ulbname', ulbid);       // Set selected ULB
                    fetchUsersByUlb(ulbid, setFieldValue); // Fetch users based on selected ULB
                  }}
                />
                <ErrorMessage
                  name="ulbname"
                  component="div"
                  className="text-danger"
                /></div>
                 <div className='col-12 col-md-6'>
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
                  onChange={async (e) => {
                    const { value } = e.target;
                    setFieldValue('user', value);
                    await fetchUserSelectedDepartments(value, setDepartments, departments);
                  }}
                />
                <ErrorMessage
                  name="user"
                  component="div"
                  className="text-danger"
                /></div>
              </div>
              {values.user && ( <div style={{ width: '80%' ,maxHeight: '500px',        
    overflowX: 'auto',           
    overflowY: 'auto',}}> <style>
    {`
      .table-container table td:nth-child(2),
      .table-container table th:nth-child(2) {
        text-align: left !important;
      }
    `}
  </style> <Table 
                      headers={["Select All", "Department"]}
                      keyMapping={{ "Select All": "checked", "Department": "department" }}
                      data={departments}
                      onCheckboxChange={handleCheckboxChange}
                      onSelectAllChange={handleSelectAllChange}
                    /></div>  )}
                    <div className="button-group">
                <SaveButton type="submit"  text={translate("Submit")} />
          </div>
            </Form>)}</Formik>
      </div>
      
    </div>
  )
}

export default FrmUserDeptConfig
