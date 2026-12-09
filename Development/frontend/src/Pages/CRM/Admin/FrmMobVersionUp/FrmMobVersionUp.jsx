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

const FrmMobVersionUp = () => {
            const { translate } = useLanguage();
    
  return (
    <div className="main">
    <Header />
    <Navbar />
    <div className="form-container">
      <HeaderLabel
        text={translate("Update Mobile Apk Version")}
        className="header-label"
      />
      <hr />
      <Formik
        initialValues={{mobver:""}}
       validationSchema={ValidationSchemas(translate).mobversion}
        >
     <Form className="main-form">
        <div className='row'><Label text={`* ${translate("Mobile Version")} :`} />
                <Field
                      name="mobver" readonly={true}
                      component={InputField}
                    />
                    <ErrorMessage
                      name="mobver"
                      component="div"
                      className="text-danger"
                    /></div><div className="button-group">
                    <SaveButton type="submit" text={translate("Submit")} />
                    {/* <SaveButton type="button" text={translate("Export to Excel")} style={{width:"150px"}}/> */}
  
                  </div>
                    </Form></Formik></div>
    </div>
  )
}

export default FrmMobVersionUp
