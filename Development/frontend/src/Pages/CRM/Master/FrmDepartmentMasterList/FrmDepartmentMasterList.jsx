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
import "./FrmDepartmentMasterList.css";
import { useNavigate } from "react-router-dom";


const FrmDepartmentMasterList = () => { 
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const { translate } = useLanguage();
    const navigate=useNavigate();
    const [departmentData, setDepartmentData] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/fetchDepartments`)
      .then((res) => res.json())
      .then((data) => {
        const formattedData = data.map((item) => ({
          deptid: item.NUM_DEPT_ID,
          deptName: item.VAR_DEPT_NAME,
          deptShortName: item.VAR_DEPT_SHORTNAME,
        }));
        setDepartmentData(formattedData);
      })
      .catch((err) => {
        console.error("Error fetching department data:", err);
      });
  }, []);

    return (
        <div className="main">
        <Header />
        <Navbar />
        <div  className="form-container">
          <HeaderLabel text={translate("Department")} className="header-label" />
          <hr />
          <div>
              <SaveButton text={translate("Add New")} to="/Masters/FrmDepartmentMaster?mode=1" />
            </div>
            <Table  headers={["Department Id", "Department Name", "Department ShortName"]}
            keyMapping={{"Department Id" : "deptid", "Department Name" : "deptName", "Department ShortName" :"deptShortName" }}
            data={departmentData}
            customCellRenderer={{
              deptid: (value, row) => (
                <span
                  className="text-primary"
                  style={{ cursor: "pointer" }}
                  onClick={() => navigate("/Masters/FrmDepartmentMaster?mode=2", { state: { id: value } })}
                >
                  {value}
                </span>
              ),
            }}/>
          </div>
    </div>
  );
};
export default FrmDepartmentMasterList;