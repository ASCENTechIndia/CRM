// import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import apiService from "../../../../../apiService";
// import Label from "../../../../Components/Label/Label";
// import Navbar from "../../../../HOC/Navbar/Navbar";
// import Header from "../../../../HOC/Header/Header";
// import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
// import SaveButton from "../../../../Components/Buttons_save/Savebutton";
// import { useLanguage } from "../../../../Context/LanguageProvider";
// import InputField from "../../../../Components/InputField/InputField";
// import { Formik, Form, Field, ErrorMessage } from "formik";
// import { ValidationSchemas } from "../../../../HOC/Validation/Validation";
// import { useAuth } from "../../../../Context/AuthContext";

// const FrmChangePassword = () => {
//   const { translate } = useLanguage();
//   const navigate = useNavigate();
//   const { user } = useAuth();
//   const ulbId = user?.ulbId;
//   const deptId = user?.deptId;
//   const depts = user?.depts;
//   const userId = user?.userId; 
   
//   const ipAddress = "192.168.1.1";

//   const handleSubmit = async (values, { setSubmitting, resetForm }) => {
//     const payload = {
//       in_UserId: userId,
//       in_ULBid: ulbId,
//       in_OldPassword: values.oldPassword,
//       in_NewPassword: values.newPassword,
//       in_encypPassword: btoa(values.newPassword), // Simple base64 for demo
//       in_ipaddr: ipAddress,
//       in_source: "web",
//     };

//     try {
//       const response = await apiService.post(`aoms_changepassword_ins`, payload);
//       const data = response.data;

//       if (data.OUT_ERRORCODE === 0) {
//         alert("Password changed successfully");
//         resetForm();
//         navigate("/dashboard"); // or wherever
//       } else {
//         alert(data.OUT_ERRORMSG);
//       }
//       resetForm();
//     } catch (error) {
//       console.error("Error changing password:", error);
//       alert("Something went wrong while changing password.");
//     } finally {
//       setSubmitting(false);
//     }
//   };
  
//   return (
//     <div className="main">
//     <Header />
//     <Navbar />

//     <div className="form-container">
//       <HeaderLabel
//         className="headerlabel"
//         text={translate("Change Password")}
//       />
//       <hr />
//       <Formik   enableReinitialize
//         initialValues={{
//             userid: userId, 
//           oldPassword: "",
//           newPassword: "",
//           confirmPassword: "",
//         }}
//         // validationSchema={ValidationSchemas(translate).changepassword}
//         onSubmit={handleSubmit} 
//       >
//         {({ setFieldValue, setFieldTouched, isSubmitting }) => (
//           <Form className="main-form">
//             <div className="row g-3">
//               <div className="col-12 col-md-6">
//                 <Label
//                   text={
//                     <>
//                       <span>{translate("User's ID")} :</span>
//                       <span className="required">*</span>
//                     </>
//                   }
//                   className="row-1"
//                 />
//                 <Field
//                   name="userid"
//                   type="text"
//                   component={InputField}
//                   value={userId}
//                   readOnly // Prevent user from editing userId
//                 />
//                 <ErrorMessage
//                   name="userid"
//                   component="div"
//                   className="text-danger"
//                 />
//               </div>
//               <div className="col-12 col-md-6">
//                 <Label
//                   text={
//                     <>
//                       <span>{translate("Old Password")} :</span>
//                       <span className="required">*</span>
//                     </>
//                   }
//                   className="row-1"
//                 />
//                 <Field
//                   name="oldPassword"
//                   type="password"
//                   component={InputField}
//                   placeholder=""
//                 />
//                 <ErrorMessage
//                   name="oldPassword"
//                   component="div"
//                   className="text-danger"
//                 />
//               </div>
//             </div>

//             <div className="row g-3">
//               <div className="col-12 col-md-6">
//                 <Label
//                   text={
//                     <>
//                       <span>{translate("New Password")} :</span>
//                       <span className="required">*</span>
//                     </>
//                   }
//                   className="row-1"
//                 />
//                 <Field
//                   name="newPassword"
//                   type="password"
//                   component={InputField}
//                   placeholder=""
//                   // onChange={(e) => {
//                   //   setFieldValue("newPassword", e.target.value);
//                   //   setFieldTouched("confirmPassword", true, false);
//                   // }}
//                 />
//                 <ErrorMessage
//                   name="newPassword"
//                   component="div"
//                   className="text-danger"
//                 />
//               </div>

//               <div className="col-12 col-md-6">
//                 <Label
//                   text={
//                     <>
//                       <span>{translate("Confirm Password")} :</span>
//                       <span className="required">*</span>
//                     </>
//                   }
//                   className="row-1"
//                 />
//                 <Field
//                   name="confirmPassword"
//                   type="password"
//                   component={InputField}
//                   placeholder=""
//                 />
//                 <ErrorMessage
//                   name="confirmPassword"
//                   component="div"
//                   className="text-danger"
//                 />
//               </div>
//             </div>

//             <div className="button-group">
//               <SaveButton
//                 type="submit"
//                 text={translate("Submit")}
//               />
//             </div>
//           </Form>
//         )}
//       </Formik>
//     </div>
//   </div>
//   )
// }

// export default FrmChangePassword

import React from "react";
import { useNavigate } from "react-router-dom";
import apiService from "../../../../../apiService";
import Label from "../../../../Components/Label/Label";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import { useLanguage } from "../../../../Context/LanguageProvider";
import InputField from "../../../../Components/InputField/InputField";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { useAuth } from "../../../../Context/AuthContext";
import GetIPAddress from "../../../../utils/ipHelper";
import config from "../../../../utils/config";

const FrmChangePassword = () => {
  const { translate } = useLanguage();
  const navigate = useNavigate();
  const { user } = useAuth();
  const ulbId = user?.ulbId;
  const userId = user?.userId;


  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
      const ipAddress = await GetIPAddress();

    if (values.newPassword !== values.confirmPassword) {
      alert("New Password and Confirm Password do not match.");
      setSubmitting(false);
      return;
    }

    const payload = {
      in_UserId: userId,
      in_ULBid: ulbId,
      in_OldPassword: values.oldPassword,
      in_NewPassword: values.newPassword,
      in_encypPassword: btoa(values.newPassword), // Base64 encode
      in_ipaddr: ipAddress,
      in_source: config.source,
    };

    try {
      const response = await apiService.post(`aoms_changepassword_ins`, payload);
      const data = response.data;

      if (data.OUT_ERRORCODE === 0) {
        alert("Password changed successfully");
        resetForm();
        navigate("/dashboard");
      } else {
        alert(data.OUT_ERRORMSG);
      }
    } catch (error) {
      console.error("Error changing password:", error);
      alert("Something went wrong while changing password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="main">
      <Header />
      <Navbar />

      <div className="form-container">
        <HeaderLabel className="headerlabel" text={translate("Change Password")} />
        <hr />
        <Formik
          enableReinitialize
          initialValues={{
            userid: userId,
            oldPassword: "",
            newPassword: "",
            confirmPassword: "",
          }}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting }) => (
            <Form className="main-form">
              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <Label
                    text={
                      <>
                        <span>{translate("User's ID")} :</span>
                        <span className="required">*</span>
                      </>
                    }
                    className="row-1"
                  />
                  <Field
                    name="userid"
                    type="text"
                    component={InputField}
                    value={userId}
                    readOnly
                  />
                </div>

                <div className="col-12 col-md-6">
                  <Label
                    text={
                      <>
                        <span>{translate("Old Password")} :</span>
                        <span className="required">*</span>
                      </>
                    }
                    className="row-1"
                  />
                  <Field
                    name="oldPassword"
                    type="password"
                    component={InputField}
                    placeholder=""
                  />
                </div>
              </div>

              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <Label
                    text={
                      <>
                        <span>{translate("New Password")} :</span>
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
                </div>
              </div>

              <div className="button-group">
                <SaveButton
                  type="submit"
                  text={translate("Submit")}
                  disabled={isSubmitting}
                />
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default FrmChangePassword;
