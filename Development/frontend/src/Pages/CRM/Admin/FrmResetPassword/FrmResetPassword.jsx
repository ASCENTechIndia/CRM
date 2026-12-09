import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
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

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const FrmResetPassword = () => {
                const { translate } = useLanguage();
                const [userDetails, setUserDetails] = useState(null); // Store API response
              const handleUserSubmit = async (values, { setSubmitting }) => {
  try {
    const userId = values.userid;

    // ✅ Check if userId exists and is valid
    if (!userId) {
      alert("Please enter a User ID.");
      setSubmitting(false);
      return;
    }

    const url = `${API_BASE_URL}/getUserDetails_tr?userId=${encodeURIComponent(userId)}`;
    console.log("🔍 Fetching user details with URL:", url);

    const res = await fetch(url);
    
    // ✅ Check response status
    console.log("📦 Response status:", res.status);
    if (!res.ok) {
      throw new Error(`HTTP error! Status: ${res.status}`);
    }

    const data = await res.json();

    console.log("📄 API response data:", data);

    if (Array.isArray(data) && data.length > 0) {
      console.log("✅ User found:", data[0]);
      setUserDetails(data[0]);
    } else {
      console.warn("⚠️ No user found for ID:", userId);
      setUserDetails(null);
      alert("No user found.");
    }
  } catch (err) {
    console.error("❌ Fetch Error:", err);
    alert("Failed to fetch user details.");
  } finally {
    setSubmitting(false);
  }
};

              
    
  return (
    <div className="main">
    <Header />
    <Navbar />
    <div className="form-container">
      <HeaderLabel
        text={translate("पासवर्ड बदल")}
        className="header-label"
      />
      <hr />
      <Formik
        initialValues={{userid:""}}
       validationSchema={ValidationSchemas(translate).resetpassword}
       onSubmit={handleUserSubmit}>
     <Form className="main-form">
        <div className='row'><Label text={`* ${translate("User's ID")} :`} />
                <Field
                      name="userid" readonly={true}
                      component={InputField}
                    />
                    <ErrorMessage
                      name="userid"
                      component="div"
                      className="text-danger"
                    /></div><div className="button-group">
                    <SaveButton type="submit" text={translate("Submit")} />
                    {/* <SaveButton type="button" text={translate("Export to Excel")} style={{width:"150px"}}/> */}
  
                  </div>
                    </Form></Formik>
                    {userDetails && ( <Formik
                     initialValues={{newPassword:"",confirmPassword:""}}
                        validationSchema={ValidationSchemas(translate).resetpassword2}
                     >
                     {({ setFieldValue, setFieldTouched }) => (<Form>  <hr /> <h5>[ User Details ]</h5>
                   <div className="row">
                <div className="col-12 col-md-4 mt-2">
                    <Label text={` ${translate("UserName")} : ${userDetails.USERNAME}`} />
                 
                     </div>
                       <div className="col-12 col-md-4 mt-2">
                    <Label text={` ${translate("Mobile No.")} : ${userDetails.MOBNO}`} />
                 
</div>
                   <div className="col-12 col-md-4 mt-2">
                    <Label text={` ${translate("Department")} : ${userDetails.DEPTID}`} />
                 
                     </div>
                  </div>
                  <div className="row">
                <div className="col-12 col-md-4 mt-2">
                    <Label text={` ${translate("Designation")} : ${userDetails.DESGID}`} />
                  
                     </div>
                       <div className="col-12 col-md-4 mt-2">
                    <Label text={`${translate("Valid From")} : ${new Date(userDetails.VALIDFROM).toLocaleDateString()}`} />
                  </div>
                   <div className="col-12 col-md-4 mt-2">
                    <Label text={`${translate("Valid Upto")} : ${new Date(userDetails.VALIDUPTO).toLocaleDateString()}`} />
                
                     </div>
                  </div><hr />
                  <div className="main-form">
                  <div className="row g-3">
              <div className="col-12 col-md-6">
                <Label
                  text={
                    <>
                      <span>{translate("Enter Password")} :</span>
                      <span className="required">*</span>
                    </>
                  }
                  className="row-1"
                />
                <Field
                  name="newPassword"
                  type="password"
                  component={InputField}
                  placeholder=""
                  onChange={(e) => {
                    setFieldValue("newPassword", e.target.value);
                    setFieldTouched("confirmPassword", true, false);
                  }}
                />
                <ErrorMessage
                  name="newPassword"
                  component="div"
                  className="text-danger"
                />
              </div>

              <div className="col-12 col-md-6">
                <Label
                  text={
                    <>
                      <span>{translate("Confirm Password")} :</span>
                      <span className="required">*</span>
                    </>
                  }
                  className="row-1"
                />
                <Field
                  name="confirmPassword"
                  type="password"
                  component={InputField}
                  placeholder=""
                />
                <ErrorMessage
                  name="confirmPassword"
                  component="div"
                  className="text-danger"
                />
              </div>
            </div></div>
            <div className="button-group">
                    <SaveButton type="submit" text={translate("Reset")} />
                    {/* <SaveButton type="button" text={translate("Export to Excel")} style={{width:"150px"}}/> */}
           </div> </Form>)}</Formik>)}</div>
    </div>
  )
}

export default FrmResetPassword
