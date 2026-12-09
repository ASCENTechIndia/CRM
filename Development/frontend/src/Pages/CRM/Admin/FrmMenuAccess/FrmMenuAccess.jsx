import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Label from "../../../../Components/Label/Label";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import { useLanguage } from "../../../../Context/LanguageProvider";
import InputField from "../../../../Components/InputField/InputField";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { ValidationSchemas } from "../../../../HOC/Validation/Validation";
import { Tab } from "bootstrap/dist/js/bootstrap.bundle.min";
import Table from "../../../../Components/Table/Table";
import { useAuth } from '../../../../Context/AuthContext';
import axios from "axios";

const FrmMenuAccess = () => {
        const { translate } = useLanguage();
        const [departments, setDepartments] = useState([]);
     const { user } = useAuth(); 
      const ulbId = user?.ulbId;
      const [userList, setUserList] = useState([]);
      const [selectedDepartmentId, setSelectedDepartmentId] = useState('');
     const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

    useEffect(() => {
  if (ulbId) {
    axios
      .get(`${API_BASE_URL}/getDepartmentsByOrgId`, 
        { 
          params : 
          {orgId: ulbId },
        })  // use encrypted GET request
      .then((res) => {
        const mappedDepartments = Array.isArray(res.data)
          ? res.data.map((item) => ({
              label: item.DEPTNAME,
              value: item.DEPTID,
            }))
          : [];

        setDepartments(mappedDepartments);
      })
      .catch((err) => {
        console.error("Error fetching departments:", err);
      });
  }
}, [ulbId]);

      useEffect(() => {
  if (selectedDepartmentId && ulbId && departments.length > 0) {
    const selectedDepartmentLabel =
      departments.find(
        (dept) => String(dept.value) === String(selectedDepartmentId)
      )?.label || "";

    axios
      .get(`${API_BASE_URL}/getUserListByDepartment`, {
        params : {
        departmentId: selectedDepartmentId,
        orgId: ulbId,
        },
      })
      .then((res) => {
        const mappeddata = Array.isArray(res.data)
          ? res.data.map((item) => ({
              ...item,
              selects: (
                <Link
                  to="/Admin/MenuAccessMst"
                  state={{
                    userid: item.NUM_USER_USERID,
                    department: selectedDepartmentId,
                    departmentName: selectedDepartmentLabel,
                  }}
                  className="text-primary"
                >
                  Select
                </Link>
              ),
            }))
          : [];

        setUserList(mappeddata);
      })
      .catch((err) => {
        console.error("Error fetching users:", err);
      });
  }
}, [selectedDepartmentId, ulbId, departments]);

      
      const handleDepartmentChange = (e) => {
        const { value } = e.target;
        setSelectedDepartmentId(value); 
      };
      

  return (
    <div className="main">
      <Header />
      <Navbar />
      <div className="form-container">
        <HeaderLabel
          text={translate("Menu Access")}
          className="header-label"
        />
        <hr />
        <Formik
          initialValues={{
            department: "",}}
         validationSchema={ValidationSchemas(translate).menuaccess}
          >
       <Form className="main-form">
        <div className='row'>
      
                    <Label text={`${translate("Department")} :`} />
                  <Field
                        name="department"
                        type="dropdown"
                        component={InputField} options={departments} onChange={handleDepartmentChange}
                      />
                      <ErrorMessage
                        name="department"
                        component="div"
                        className="text-danger"
                      /></div>   
                      {userList.length > 0 && (
           <Table
  headers={["Select", "UserID", "Customer Name", "Contact No.", "Designation"]}
  keyMapping={{
    "Select": "selects",
    "UserID": "NUM_USER_USERID",
    "Customer Name": "VAR_USER_USERNAME",
    "Contact No.": "VAR_USER_MOBNO",
    "Designation": "VAR_DESG_NAME"
  }}
  data={userList}
/>)}

                      </Form></Formik></div>
    </div>
  )
}

export default FrmMenuAccess