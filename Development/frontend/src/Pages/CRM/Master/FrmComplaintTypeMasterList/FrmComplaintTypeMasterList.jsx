import React, { useState, useEffect } from "react";
import Label from "../../../../Components/Label/Label";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import { useLanguage } from "../../../../Context/LanguageProvider";
import InputField from "../../../../Components/InputField/InputField";
import { Formik, Form, Field, ErrorMessage } from "formik";
import Table from "../../../../Components/Table/Table"
import { ValidationSchemas } from "../../../../HOC/Validation/Validation";
import { useAuth } from "../../../../Context/AuthContext";
import "./FrmComplaintTypeMasterList.css";
import axios from "axios";
import { useNavigate } from "react-router";

const FrmComplaintTypeMasterList = () => { 
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const { translate } = useLanguage();
    const { user } = useAuth();
    const ulbId = user?.ulbId;
    const [departments, setDepartments] = useState([]);
    const [complaintTypes, setComplaintTypes] = useState([]);
    const [selectedDept, setSelectedDept] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
      const fetchDepartments = async () => {
        try {
          const response = await axios.get(`${API_BASE_URL}/fetchDepartmentsconfig?ulbId=${ulbId}`);
          setDepartments(response.data);
        } catch (error) {
          console.error("Error fetching departments", error);
        }
      };
  
      fetchDepartments();
    }, [ulbId]);

    const handleDepartmentChange = async (e) => {
      const departmentId = e.target.value;
      setSelectedDept(departmentId);
  
      try {
        const response = await axios.get(
          `${API_BASE_URL}/getComplaintTypes?ulbId=${ulbId}&departmentId=${departmentId}`
        );
        const data = response.data;
        if (data.length > 0) {
          setComplaintTypes(data);
        } else {
          setComplaintTypes([]); 
          alert("No record found");
          const updatedDepartments = departments.filter(
            (dept) => dept.DEPTID.toString() !== departmentId
          );
          setDepartments(updatedDepartments);
        }
      } catch (error) {
        console.error("Error fetching complaint types:", error);
        alert("Something went wrong while fetching data.");
      }
    };

    return (
        <div className="main">
        <Header />
        <Navbar />
        <div className="form-container">
          <HeaderLabel text={translate("तक्रारिचा प्रकार")} className="header-label" />
          <hr />
          <Formik 
          initialValues={{
            dept:'',
          }}
          validationSchema={ValidationSchemas(translate).departmentMaster}>
              <Form className="main-form">
          <div className="d-flex justify-content-start  ">
              <SaveButton text={translate("Add New")} to="/Masters/FrmComplaintTypeMaster" />
            </div>
            <div className="d-flex mt-5 justify-content-center" >
            <Label className="label1 mt-2" text={<> {translate("Department")} : <span className="required">*</span></>} />
            <Field name="dept" component={InputField} type="dropdown"   className="form-select"  
             options={departments.map((dept) => ({
              value: dept.DEPTID,
              label: dept.DEPTNAME,
            }))}
            onChange={handleDepartmentChange} 
          />
            <ErrorMessage name="dept" component="div" className="text-danger" />
                </div>
                </Form>
                </Formik>
                {complaintTypes.length > 0 && (
            <Table  headers={["Department", "Complaint Type"]}
            data={complaintTypes}
            keyMapping={{"Department" : "DEPARTMANTNAME", "Complaint Id": "COMPLAINTID", "Complaint Type" : "COMPLAINT_TYPE"}}
           
            customCellRenderer={{   COMPLAINT_TYPE: (value, row) => (
              <span
                className="text-primary"
                style={{ cursor: "pointer" }}
                onClick={() => navigate("/Masters/FrmComplaintTypeMaster?mode=2", { state: { COMPLAINTID: row.COMPLAINTID } })}
              >
                {value}
              </span>
            ),
          }}/>)}
          </div>
         
    </div>
  );
};
export default FrmComplaintTypeMasterList;