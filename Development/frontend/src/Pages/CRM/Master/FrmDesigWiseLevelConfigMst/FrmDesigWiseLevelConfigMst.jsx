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

const FrmDesigWiseLevelConfigMst = () => {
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
    const [designationOptions, setDesignationOptions] = useState([]);
     const [initialValues, setInitialValues] = useState({
                    department: "",
                    designation: "",
                    level: "",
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
              .post("getDesigWiseLevelById", { configId:id,orgId:ulbId  })
              .then((response) => {
                const data = response.data.data;
                // console.log("re",data)
                const newInitialValues = {
                  department: data.DEPTID,
                  designation: data.NUM_DESIGLEVLCFG_DESIGID,
                  level: data.NUM_DESIGLEVLCFG_LEVELID,
                };
                setInitialValues(newInitialValues);
                // Fetch designations for the selected department
                fetchDesignations(data.DEPTID);
              })
              .catch((error) => {
                console.error("Error fetching designation wise level data for update:", error);
              })
              .finally(() => {
                setLoading(false);
              });
          }
        }, [mode, id]);

const fetchDesignations = async (deptId) => {
  try {
    if (!deptId) return;

    const res = await apiService.post("getDesignationByDept", {
      orgId: ulbId,
      deptId: deptId,
    });

    if (res?.data?.success) {
      // 🔥 remove duplicates using Map
      const unique = Array.from(
        new Map(
          res.data.data.map((item) => [
            item.DESIG_ID,
            {
              label: item.DESIG_ENAME,
              value: item.DESIG_ID,
            },
          ])
        ).values()
      );

      setDesignationOptions(unique);
    } else {
      setDesignationOptions([]);
    }
  } catch (err) {
    console.error("Error fetching designations:", err);
    setDesignationOptions([]);
  }
};

const handleSubmit = async (values) => {
  if(!values.department){
    alert("Please select department.");
    return;
  }
   if(!values.level){
    alert("Plaese select Level");
    return;
  }  
  if(!values.designation)
    {alert("Please select designation");
    return;
  }
  try {
    setLoading(true);

    const payload = {
      in_userid: userId,
      in_ulbid: ulbId,
      in_levelid: values.level,
      in_desigid: values.designation,
    };

    const response = await apiService.post("insertDesigWiseLevelConfig", payload);

    if (response?.data?.out_errcode === 9999) {
      alert(translate(response?.data?.out_errmsg));
      navigate("/Masters/FrmDesigWiseLevelConfigList");
    } else {
      alert(response?.data?.out_errmsg || translate("Error saving record"));
    }
  } catch (error) {
    console.error("Error saving designation wise level configuration:", error);
    alert(translate("Error saving record"));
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
                     setFieldValue("designation", "");
    fetchDesignations(value);
    }}/>
                <ErrorMessage name="department" component="div" className="text-danger" />
              </div>
              <div className="col">
                <Label text={<> {translate("Designation")} : <span className="required">*</span></>} />
                <Field name="designation" type="dropdown" options={designationOptions} component={InputField} className="form-control" />
                <ErrorMessage name="designation" component="div" className="text-danger" />
              </div>
                <div className="col">
                <Label text={<> {translate("Level")} : <span className="required">*</span></>} />
                <Field name="level"  type="dropdown" options={levelOptions} component={InputField} className="form-control" />
                <ErrorMessage name="level" component="div" className="text-danger" />
              </div>
            </div>
          
            <div className="button-group">
          <SaveButton type="submit" text={mode === '2' ? translate("Update") : translate("Submit")} />
            <SaveButton type="button" text={translate("Back")} onClick={() => navigate("/Masters/FrmDesigWiseLevelConfigList")}/>
            </div>
          </Form>)}</Formik></div>
      
    </div>
  )
}

export default FrmDesigWiseLevelConfigMst
