import React, { useState, useEffect } from "react";
import Header from '../../../../HOC/Header/Header'
import Navbar from '../../../../HOC/Navbar/Navbar'
import HeaderLabel from '../../../../Components/HeaderLabel/HeaderLabel'
import { useLanguage } from "../../../../Context/LanguageProvider";
import SaveButton from "../../../../Components/Buttons_save/Savebutton"
import Table from "../../../../Components/Table/Table"
import Label from "../../../../Components/Label/Label"
import "./FrmUserList.css"
import { Formik, Form ,Field, ErrorMessage } from "formik";
import InputField from "../../../../Components/InputField/InputField"
import { ValidationSchemas } from '../../../../HOC/Validation/Validation';
import { useAuth } from "../../../../Context/AuthContext";
import axios from "axios";
import { Link } from "react-router-dom"

const FrmUserList = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

    const { translate } = useLanguage();
      const { user } = useAuth();
      const ulbid = user?.ulbId;
      const deptId = user?.deptId;
      const depts = user?.depts;
    const [departments, setDepartments] = useState([]);
    const [userList, setUserList] = useState([]);

    
  useEffect(() => {
    fetch(`${API_BASE_URL}/getDepartments_t?ulbid=${ulbid}`)
      .then((res) => res.json())
      .then((data) => {
        const formatted = data.map((dept) => ({
          label: dept.DEPTNAME,
          value: dept.DEPTID,
        }));
        setDepartments(formatted);
      })
      .catch((err) => {
        console.error("Failed to fetch departments", err);
      });
  }, [ulbid]);

  
  // 🔁 Handler for department change
  const handleWardChange = async (deptId) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/getUsersByUlbAndDept`, {
        params: { ulbid, deptid: deptId }
      });
      setUserList(res.data);
    } catch (error) {
      console.error("Failed to fetch users", error);
      setUserList([]);
    }
  };


  return (
    <div >
    <Header />
    <Navbar />

    <div className="form-container">
      <HeaderLabel
        className="headerlabel"
        text={translate("वापरकर्ताची यादी")}
      />
      <hr /> 
      
      <div className="row_vapar_yadi">
      <SaveButton text={translate("Add New")} to="/Admin/FrmUserMaster?mode=1" />
            </div><hr />
            <Formik initialValues={{ward:""}}           
            validationSchema={ValidationSchemas(translate).userlist}>
          {({ setFieldValue }) => ( <Form className='main-form'> <div className="row">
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
                  name="ward"
                  component={InputField}
                  type="dropdown"
                  options={departments}
                  className="form-control"
                  onChange={(e) => {
                    const selectedId = e.target.value;
                    setFieldValue("ward", selectedId);
                    handleWardChange(selectedId); // 🔁 fetch users on change
                  }}
                />
                <ErrorMessage
                  name="ward"
                  component="div"
                  className="text-danger"
                />
            </div></Form>)}</Formik>
            <div className="table-container">
              {userList.length >0 && (
            <Table
  headers={[
    translate("Select"),
    translate("User ID"),
    translate("User Name"),
    translate("Mobile No."),
    translate("Designation"),
  ]}
  data={userList.map((item) => ({
    updatestatus:  (
      <Link
        to={`/Admin/FrmUserMaster?mode=2`}
        state={{ userId: item.USERID }}
        className="btn btn-link"
      >
        {translate("Update")}
      </Link>
    ),
    userId: item.USERID,
    userName: item.USERNAME,
    mobileNo: item.MOBNO,
    designation: item.DESG,
  }))}
  keyMapping={{
    [translate("Select")]: "updatestatus",
    [translate("User ID")]: "userId",
    [translate("User Name")]: "userName",
    [translate("Mobile No.")]: "mobileNo",
    [translate("Designation")]: "designation",
  }}
/>)}
        </div>
      </div>
    </div>
  )
}

export default FrmUserList