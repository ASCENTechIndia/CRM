import React, { useState,useEffect } from "react";
import Header from "../../../../HOC/Header/Header";
import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
import Navbar from "../../../../HOC/Navbar/Navbar";
import InputField from "../../../../Components/InputField/InputField";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import { useLanguage } from "../../../../Context/LanguageProvider";
import { Formik, Form, Field, ErrorMessage } from "formik";
import Label from "../../../../Components/Label/Label";
import { ValidationSchemas } from "../../../../HOC/Validation/Validation";
import Table from "../../../../Components/Table/Table";
import { useNavigate } from "react-router-dom";
import { useAuth } from '../../../../Context/AuthContext';
import GetIPAddress from "../../../../utils/ipHelper";
import config from "../../../../utils/config";

const FrmComplainSubtypeConfig = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const { translate } = useLanguage();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [ulbs, setUlbs] = useState([]);
  const [complaintTypes, setComplaintTypes] = useState([]);
  const [complaintSubTypes, setComplaintSubTypes] = useState([]);

  useEffect(() => {
    const fetchUlbs = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/getCorporations`);
        const data = await response.json();
        const formatted = data.map((item) => ({
          label: item.CORPORATIONNAME,
          value: item.CORPORATIONID,
        }));
        setUlbs(formatted);
      } catch (error) {
        console.error("Failed to fetch ULBs", error);
      }
    };

    fetchUlbs();
  }, []); 
  useEffect(() => {
    const fetchUlbs = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/getCorporations`);
        const data = await response.json();
        const formatted = data.map((item) => ({
          label: item.CORPORATIONNAME,
          value: item.CORPORATIONID,
        }));
        setUlbs(formatted);
      } catch (error) {
        console.error("Failed to fetch ULBs", error);
      }
    };

    fetchUlbs();
  }, []);

  const fetchComplaintTypes = async (ulbId, setComplaintTypes) => {
    try {
      const res = await fetch(`${API_BASE_URL}/fetchComplaintTypes_tranc?ulbId=${ulbId}`);
      const data = await res.json();
      const formatted = data.map(item => ({
        label: item.COMPLNTTYP_TYPE,
        value: item.COMPLNTTYP_ID
      }));
      setComplaintTypes(formatted);
    } catch (err) {
      console.error("Failed to fetch complaint types", err);
    }
  };

  const fetchComplaintSubTypes = async (ulbId, complaintType) => {
    try {
      // Fetch all possible subtypes
      const res = await fetch(`${API_BASE_URL}/GetMasterConfdtls?ulbid=${ulbId}&complaintType=${complaintType}`);
      const data = await res.json();
  
      // Fetch only currently configured subtypes (active ones)
      const configRes = await fetch(`${API_BASE_URL}/fetchComplaintSubtypeConfig?ulbId=${ulbId}&complaintSubTypeId=${complaintType}`);
      const configData = await configRes.json();
      const configuredIds = configData.map(item => Number(item.COMPLSUBTYPID));
  
      // Map data into your frontend format
      const formatted = data.map((item) => {
        const isChecked = configuredIds.includes(Number(item.COMSUBTYPEID));
        const previousStatus = isChecked ? 'Y' : 'N'; // fixed logic
        const currentStatus = isChecked ? 'Y' : 'N';   // current UI state
  
        return {
          id: item.COMSUBTYPEID,
          complaintsubtype: item.COMPSUBTYPENAME,
          checked: isChecked,
          previousStatus,
          currentStatus,
        };
      });
  
      setComplaintSubTypes(formatted);
    } catch (err) {
      console.error("Failed to fetch complaint subtypes", err);
    }
  };
  
  const handleCheckboxChange = (index, key, value) => {
    const updated = [...complaintSubTypes];
    updated[index][key] = value;
  
    if (key === "checked") {
      updated[index].currentStatus = value ? 'Y' : 'N';
    }
  
    setComplaintSubTypes(updated);
  };
  
  const handleSelectAllChange = (isChecked) => {
    const updated = complaintSubTypes.map((item) => ({
      ...item,
      checked: isChecked,
      currentStatus: isChecked ? 'Y' : 'N',
    }));
    setComplaintSubTypes(updated);
  };
  

  const submitComplaintSubtypeConfig = async (values, setSubmitting, resetForm) => {
    try {
      const allPreviouslyUnselected = complaintSubTypes.every(item => item.previousStatus === 'N');
      const someCurrentlySelected = complaintSubTypes.some(item => item.currentStatus === 'Y');
      
      const mode = allPreviouslyUnselected && someCurrentlySelected ? 1 : 2;

    // Log for debugging
    console.log("Updated complaintSubTypes before constructing string:", complaintSubTypes);

    // Build the string from the latest complaintSubTypes values
    const in_complnsubtypetstr = complaintSubTypes
      .map((item) => `${item.id}#${item.previousStatus}#${item.currentStatus}`)
      .join("$");

      const ip = await GetIPAddress();
      const payload = {
        In_UserId: user?.userId ?? 0,
        In_OrgId: parseInt(values.mname),
        in_complnsubtypetstr,
        in_mode: mode, // mode is set to 2 for update
        in_ipaddress: ip,
        in_source: config.source,
      };
  
      console.log("Payload:", payload);
  
      // Call the API
      const res = await fetch(`${API_BASE_URL}/aomcm_complaintsubtypeconfig_ins`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
  
      const result = await res.json();
  
      if (result.OUT_ERRORCODE === 9999) {
        alert(result.OUT_ERRORMSG);
        // navigate("/dashboard");
        resetForm();
      } else {
        alert(`Error: ${result.OUT_ERRORMSG}`);
      }
    } catch (err) {
      console.error("API error:", err);
      alert("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };
  
                                                        
  return (
    <div>
      <Header />
      <Navbar />
      <div className="form-container">
        <HeaderLabel
          className="headerlabel"
          text={translate("Complain SubType Config")}
        />
        <hr />
        <Formik
          initialValues={{ mname: "", ctype: "" }}
          validationSchema={ValidationSchemas(translate).complainsubconfig}
          onSubmit={(values, { setSubmitting ,resetForm}) => submitComplaintSubtypeConfig(values, setSubmitting,resetForm)}        >          
             {({ setFieldValue, values  }) => (
          <Form className="main-form">
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <Label
                  text={
                    <>
                      {" "}
                      {translate("Muncipality Name")} :{" "}
                      <span className="required">*</span>
                    </>
                  }
                />
                <Field
                  name="mname"
                  type="dropdown"
                  component={InputField}
                  className="form-control"
                  options={ulbs}
                  onChange={async (e) => {
                    const value = e.target.value;
                    setFieldValue('mname', value);
                    await fetchComplaintTypes(value, setComplaintTypes);
                    setComplaintSubTypes([]); // clear subtypes on ULB change
                    setFieldValue('ctype', ''); // reset complaint type
                  }}
                />
                <ErrorMessage
                  name="mname"
                  component="div"
                  className="text-danger"
                />
              </div>
              <div className="col-12 col-md-6">
                <Label
                  text={
                    <>
                      {" "}
                      {translate("Complain Type")} :{" "}
                      <span className="required">*</span>
                    </>
                  }
                />
                <Field
                  name="ctype"
                  type="dropdown"
                  component={InputField}
                  className="form-control"
                  options={complaintTypes}
                  onChange={async (e) => {
                    const value = e.target.value;
                    setFieldValue('ctype', value);
                    if (values.mname) {
                      await fetchComplaintSubTypes(values.mname, value);
                    }
                  }}
                />
                <ErrorMessage
                  name="ctype"
                  component="div"
                  className="text-danger"
                />
              </div>
            </div>
            {values.ctype && (  <Table
              headers={["Select All", "Complain SubType Name"]}
              keyMapping={{
                "Select All": "checked",
                "Complain SubType Name": "complaintsubtype",
              }}
              data={complaintSubTypes}
              onCheckboxChange={handleCheckboxChange}
                      onSelectAllChange={handleSelectAllChange}
            />)}
            <div className="button-group">
              <SaveButton type="submit" text={translate("Submit")} />
              <SaveButton
                type="button"
                text={translate("Back")}
                onClick={() => navigate("/dashboard")}
              />
            </div>
          </Form>)}
        </Formik>
      </div>
    </div>
  );
};

export default FrmComplainSubtypeConfig;
