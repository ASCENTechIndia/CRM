import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Label from "../../../../Components/Label/Label";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import { useLanguage } from "../../../../Context/LanguageProvider";
import InputField from "../../../../Components/InputField/InputField";
import { Formik, Form, Field, ErrorMessage } from "formik";
import CalendarIcon from "../../../../Components/Calendar/CalendarIcon";
import { ValidationSchemas } from "../../../../HOC/Validation/Validation";
import Table from "../../.././../Components/Table/Table";
import apiService from "../../../../../apiService";
import { useAuth } from '../../../../Context/AuthContext';
import axios from "axios";
import config from "../../../../utils/config";
import GetIPAddress from "../../../../utils/ipHelper";

const FrmMenuAccessMst = () => {
        const { translate } = useLanguage();
        const location = useLocation();
        const navigate = useNavigate();
        const departmentName = location.state?.departmentName;
        const userid = location.state?.userid;
        const department = location.state?.department;
        const [userMenuList, setUserMenuList] = useState([]);
        const { user } = useAuth(); 
        const ulbId = user?.ulbId;
        const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

     useEffect(() => {
  if (userid && department) {
    axios
      .get(`${API_BASE_URL}/getUserMenu`, {
        params : {
        userId: userid,
        deptId: department, },
      })
      .then((res) => {
        const mappedData = Array.isArray(res.data)
          ? res.data.map((item) => ({
              checked: false,
              VAR_MENUMASTER_PAGETITLE: item.VAR_MENUMASTER_PAGETITLE,
            }))
          : [];

        setUserMenuList(mappedData);
      })
      .catch((err) => {
        console.error("Error fetching user menu:", err);
      });
  }
}, [userid, department]);

        const handleSubmit = async () => {
                    const ip=await GetIPAddress();
          const selectedMenuIds = userMenuList
            .filter(item => item.checked)
            .map(item => item.NUM_MENUMASTER_MENUID)
            .join("#"); // "101#102"
        
          const payload = {
            in_OrgId: ulbId,
            in_UserCode: userid,
            in_String: selectedMenuIds,
            in_UserId: userid,
            in_DeptId: department,
            in_ipaddress: ip,
            in_source: config.source
          };
        
          apiService.post(`aoup_useraccess_ins`, payload)
            .then(res => {
              console.log("Response:", res.data);
              if (res.data.OUT_ERRORCODE < 0) {
                alert("Error: " + res.data.OUT_ERRORMSG);
                navigate(-1);
              } else {
                alert("Access updated successfully");
                navigate(-1);
              }
            })
            .catch(err => {
              console.error("Error submitting access:", err);
            });
        };
        const handleCheckboxChange = (index) => {
          const updatedList = [...userMenuList];
          updatedList[index].checked = !updatedList[index].checked;
          setUserMenuList(updatedList);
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
        initialValues={{userid:"",
          department: "",}}
       validationSchema={ValidationSchemas(translate).menuaccess}
        >
     <Form className="main-form ">
      <div className='row'>
    <div className='col'>
                  <Label text={`${translate("User ID")} : ${userid} `} />
                </div>
                       <div className='col'>
                  <Label text={`${translate("Department")} : ${departmentName}`} />
              </div>   </div> 
         <div className="table-container">
          <Table 
          headers={["Select","Page Title"]}
          keyMapping={{"Select":"checked","Page Title":"VAR_MENUMASTER_PAGETITLE","Id": "NUM_MENUMASTER_MENUID"}}
          data={userMenuList}
          showCheckboxInHeader={false}
          onCheckboxChange={handleCheckboxChange}/></div> 
               <div className="button-group">
              <SaveButton
                type="submit"
                text={translate("Submit")} onClick={handleSubmit}
              />
            </div>       </Form></Formik></div>
  </div>
  )
}

export default FrmMenuAccessMst;