import React, { useState, useEffect } from "react";
import Label from "../../../../Components/Label/Label";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import { useLanguage } from "../../../../Context/LanguageProvider";
import InputField from "../../../../Components/InputField/InputField";
import { Formik, Form, Field, ErrorMessage } from "formik";
import Table from "../../../../Components/Table/Table";
import { ValidationSchemas } from "../../../../HOC/Validation/Validation";
import { useAuth } from "../../../../Context/AuthContext";
import "./FrmDepartmentMaster.css";
import { useLocation,useNavigate } from "react-router-dom";
import { useSearchParams } from "react-router-dom";


const FrmDepartmentMaster = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const { translate } = useLanguage();
  const navigate = useNavigate()
  const location = useLocation();
  const departmentId = location.state?.id;
  const [searchParams] = useSearchParams();
  const mode = Number(searchParams.get("mode"));
   const [initialValues, setInitialValues] = useState({
    EName: '',
    MName: '',
    SName: '',
    aStatus: false
  });

  useEffect(() => {
    if (departmentId) {
      fetch(`${API_BASE_URL}/fetchDepartmentById?deptMastId=${departmentId}`)
        .then((res) => res.json())
        .then((data) => {
          setInitialValues({
            EName: data.VAR_DEPT_NAME || '',
            MName: data.VAR_DEPT_MNAME || '',
            SName: data.VAR_DEPT_SHORTNAME || '',
            aStatus: data.VAR_DEPT_CRMACTIVE === 'Y'
          });
        })
        .catch((err) => {
          console.error("Error fetching department:", err);
        });
    }
  }, [departmentId]);

  const handleSubmit = (values, { setSubmitting }) => {
    const payload = {
      in_Mode:  mode,
      in_DeptId: departmentId || 0,
      in_Dept_EName: values.EName,
      in_Dept_MName: values.MName,
      in_Dept_SName: values.SName,
      in_Flag: values.aStatus ? "Y" : "N"
    };

    fetch(`${API_BASE_URL}/aomcm_departmentmaster_ins`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    })
      .then(res => res.json())
      .then(data => {
        if (data.OUT_ERRORCODE === 0 || data.OUT_ERRORCODE === 110) {
          alert(data.OUT_ERRORMSG || "Department saved successfully!");
          navigate("/Masters/FrmDepartmentMasterList");

        } else {
          alert(data.OUT_ERRORMSG || "Something went wrong.");
        }
      })
      .catch(err => {
        console.error("Error saving department:", err);
        alert("Server error while saving department.");
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  return (
    <div className="main">
      <Header />
      <Navbar />
      <div className="form-container">
        <HeaderLabel text={translate("Department Master")} className="header-label" />
        <hr />
        <Formik 
          initialValues={initialValues} 
          enableReinitialize={true} 
          validationSchema={ValidationSchemas(translate).departmentMaster}
          onSubmit={handleSubmit}>
          <Form className="main-form">
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <Label text={<> {translate("Department Name(English)")} : <span className="required">*</span></>} />
                <Field name="EName" component={InputField} className="form-control" />
                <ErrorMessage name="EName" component="div" className="text-danger" />
              </div>
              <div className="col-12 col-md-6">
                <Label text={<> {translate("Department Name(Marathi)")} : <span className="required">*</span></>} />
                <Field name="MName" component={InputField} className="form-control" />
                <ErrorMessage name="MName" component="div" className="text-danger" />
              </div>
            </div>

            <div className="row g-3">
          <div className="col-12 col-md-6">
            <Label text={<>{translate("Department Short Name")} : <span className="required">*</span></>} />
            <Field name="SName" component={InputField} className="form-control" />
            <ErrorMessage name="SName" component="div" className="text-danger" />
          </div>
          <div className="col-12 col-md-6 mt-5">
        <div className="d-flex flex-wrap align-items-center">
          <Label className="me-2 mb-1" text={<>{translate("Active Status")} : <span className="required">*</span></>} />
          <Field
            type="checkbox"
            name="aStatus"
            className="form-check-input"
            style={{ border: "1px solid #000" }}
          />
        </div>
        <ErrorMessage name="aStatus" component="div" className="text-danger" />
      </div>
        </div>
            <div className="button-group">
            <SaveButton type="submit" text={mode === 2 ? translate("Update") : translate("Submit")} />
            </div>
          </Form>
        </Formik>
      </div>
    </div>
  );
};

export default FrmDepartmentMaster;
