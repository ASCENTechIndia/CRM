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
import { useLocation, useSearchParams,useNavigate  } from "react-router-dom";
import { useLoader } from "../../../../Context/LoaderContext";
import { inputHandlers } from "../../../../HOC/Validation/InputValidations";
import GetIPAddress from "../../../../utils/ipHelper";
import config from "../../../../utils/config";
import apiService from "../../../../../apiService";

const FrmComplaintTypeConfig = () => {
        const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
          const navigate = useNavigate();
          const { setLoading } = useLoader();
        const { translate } = useLanguage();
         const { user } = useAuth(); 
        const ulbId = user?.ulbId;
        const userId= user?.userId;
        const location = useLocation();
        const [searchParams] = useSearchParams();
        const mode = searchParams.get("mode");
        const id = searchParams.get("id");
        const [departments, setDepartments] = useState([]);
        const [levelOptions, setLevelOptions] = useState([]);
        const [compTypeOptions, setCompTypeOptions] = useState([]);
         const [initialValues, setInitialValues] = useState({
                        department: "",
                        compType: "",
                        level: "",
                        days: "",
                        });
        useEffect(() => {
              fetch(`${API_BASE_URL}/getDepartments?ulbId=${ulbId}`)
                .then((res) => res.json())
                .then((data) => {
                  const mappedDepartments = data.map((item) => ({
                    label: item.DEPTNAME,
                    value: item.DEPTID,
                  }));
                  setDepartments(mappedDepartments);
                })
                .catch((err) => {
                  console.error('Error fetching departments:', err);
                });
    
              apiService
        .get("getLevels") // your backend route
        .then((response) => {
          const options = response.data.data.map((item) => ({
            label: item.VAR_LEVEL_LEVEL,
            value: item.NUM_LEVEL_ID,
          }));
    
          setLevelOptions(options);
        })
        .catch((error) => {
          console.error("Error fetching level list:", error);
        });
    
            }, [ulbId]);   
    
            useEffect(() => {
              // console.log("mode",mode,id)
              if (mode === "2" && id) {
                setLoading(true);
                apiService
                  .post("getComplaintTypeConfigById", { configId:id,orgId:ulbId  })
                  .then(async (response) => {
                    const data = response.data.data;
                    // console.log("re",data)
                    // Fetch complaint types for the selected department first
                    await fetchCompType(data.DEPTID);
                    
                    const newInitialValues = {
                      department: data.DEPTID,
                      compType: data.NUM_COMPLNTTYP_ID,
                      level: data.NUM_COMPLNTCFG_LEVELID,
                      days: data.VAR_COMPLNTCFG_DAYS,
                    };
                    setInitialValues(newInitialValues);
                  })
                  .catch((error) => {
                    console.error("Error fetching complaint type config data for update:", error);
                  })
                  .finally(() => {
                    setLoading(false);
                  });
              }
            }, [mode, id]);
    const fetchCompType = async (deptId) => {
    // console.log("dept",deptId,ulbId)
    try {
      if (!deptId) return;
      const res = await fetch(`${API_BASE_URL}/getComplaintTypes_subtypemaster?ulbId=${ulbId}&departmentId=${deptId}`);
      const data = await res.json();   // ✅ VERY IMPORTANT
      // console.log("data", data);
      // 🔥 remove duplicates using Map
     const unique = Array.from(
  new Map(
    data.map((item) => [
      item.NUM_COMPLNTTYP_ID,
      {
        label: item.VAR_COMPLNTTYP_TYPE,
        value: item.NUM_COMPLNTTYP_ID,   // ✅ FIXED
      },
    ])
  ).values()
);

      setCompTypeOptions(unique);
      return unique; // Return the options
    } catch (err) {
      console.error("Error fetching complaint types:", err);
      setCompTypeOptions([]);
      return [];
    }
  };

  const handleSubmit = async (values) => {
    try {
      setLoading(true);
      
      // Validate required fields
      if (!values.department || !values.compType || !values.level || !values.days) {
        alert(translate("Please fill all required fields"));
        setLoading(false);
        return;
      }

      const payload = {
        in_userid: userId,
        in_ulbid: ulbId,
        in_levelid: Number(values.level),
        in_complnttypeid: Number(values.compType),
        in_days: values.days,
        in_mode: mode === "2" ? 2 : 1, // 1 for insert, 2 for update
        in_id: mode === "2" ? Number(id) : null,
      };

      const response = await apiService.post("insertComplaintLevelConfig", payload);
      
      if (response.data.out_errcode === 9999) {
        alert(response.data.out_errmsg);
       
      } else {
        alert(response.data.out_errmsg || translate("Operation failed"));
      }
       navigate("/Masters/FrmComplaintTypeConfigList");
    } catch (error) {
      console.error("Error submitting form:", error);
      alert(translate("Error processing request"));
    } finally {
      setLoading(false);
    }
  };

  return (
   <div className="main">
    <Header />
    <Navbar />
    <div className="form-container">
      <HeaderLabel text={translate("Designation Wise Level Configuration Master")} className="header-label" />
      <hr />
      <Formik 
    initialValues={initialValues}
    enableReinitialize
    onSubmit={handleSubmit}
        >
                       {({ setFieldValue }) => (
 <Form className="main-form">
            <div className="row">
              <div className="col">
                <Label text={<> {translate("Department")} : <span className="required">*</span></>} />
                <Field name="department" type="dropdown"  options={departments} component={InputField} className="form-control"  onChange={async (e) => {
                    const { value } = e.target;
                    setFieldValue('department', value);
                     setFieldValue("compType", "");
    fetchCompType(value); 
    }}/>
                <ErrorMessage name="department" component="div" className="text-danger" />
              </div>
              <div className="col">
                <Label text={<> {translate("Complaint Type")} : <span className="required">*</span></>} />
                <Field name="compType" type="dropdown" options={compTypeOptions} component={InputField} className="form-control" />
                <ErrorMessage name="compType" component="div" className="text-danger" />
              </div> </div>
               <div className="row">
                <div className="col">
                <Label text={<> {translate("Level")} : <span className="required">*</span></>} />
                <Field name="level"  type="dropdown" options={levelOptions} component={InputField} className="form-control" />
                <ErrorMessage name="level" component="div" className="text-danger" />
              </div>
               <div className="col">
                <Label text={<> {translate("Days")} : <span className="required">*</span></>} />
                <Field name="days"  component={InputField} className="form-control" />
                <ErrorMessage name="days" component="div" className="text-danger" />
              </div>
           
          </div>
            <div className="button-group">
          <SaveButton type="submit" text={mode === '2' ? translate("Update") : translate("Submit")} />
            <SaveButton type="button" text={translate("Back")} onClick={() => navigate("/Masters/FrmComplaintTypeConfigList")}/>
            </div>
          </Form>)}</Formik></div>
      
    </div>
  )
}

export default FrmComplaintTypeConfig
