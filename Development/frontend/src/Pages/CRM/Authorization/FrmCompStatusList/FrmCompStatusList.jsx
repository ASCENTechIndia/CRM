import React, { useState,useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Label from "../../../../Components/Label/Label";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import { useLanguage } from "../../../../Context/LanguageProvider";
import InputField from "../../../../Components/InputField/InputField";
import { Formik, Form, Field, ErrorMessage } from "formik";
import Table from "../../../../Components/Table/Table";
import { Link } from "react-router-dom";
import { useAuth } from "../../../../Context/AuthContext";
import apiService from "../../../../../apiService";
import { ValidationSchemas } from "../../../../HOC/Validation/Validation";
import { useLoader } from "../../../../Context/LoaderContext";

const FrmCompStatusList = () => {
    const { translate } = useLanguage();
     const { user } = useAuth();
     const {setLoading}=useLoader();
    const ulbId = user?.ulbId;
   const depts = user?.depts === null ? "" : user?.depts;

    const deptId=user?.deptId;
    const userId=user?.userId;
    const prabhagId=user?.prabhagID;
        const [wardOptions, setWardOptions] = useState([]);
        const [complaints, setComplaints] = useState([]);
        const [submitted, setSubmitted] = useState(false);
        const navigate = useNavigate(); 

            useEffect(() => {
        apiService
          .get(`getActiveWards`)
          .then((res) => {
            const data = res.data;
            const options = data.map((item) => ({
              label: item.VAR_WARD_NAME,
              value: item.NUM_WARD_ID,
            }));
            setWardOptions(options);
          })
          .catch((err) => {
            console.error("Error fetching wards:", err);
          });
      }, []);
    
       
  return (
    <div>
    <Header />
    <Navbar />
    <div className="form-container">
      <HeaderLabel
        text={translate("तक्रार स्थितीची यादी")}
        className="header-label"
      />
      <hr />
      <Formik
        initialValues={{
          ward: "",
          complaintNo: ""
        }}
        // validationSchema={ValidationSchemas(translate).compstatuslist}
  onSubmit={(values) => {
   const normalizedDepts =
  depts && depts !== "null" && depts !== null
    ? depts
    : deptId || "";
  const payload = {
    orgId: ulbId?.toString() || "", // ensure string
    userDepId: deptId?.toString() || "",
    userCode: userId || "",
    dptConfig: normalizedDepts,
    txtSearch: values.complaintNo?.trim() || "",
    selectedPrabhag:values.ward|| "-1", // static as per your sample
    prabhagIds: "", // dynamic
  };

  console.log("📤 Request payload:", payload);

  setSubmitted(false);
  setLoading(true);

  apiService
    .post(`getComplaintList`, payload)
    .then((res) => {
     const { success, message, data } = res.data || {};

    // ✅ 1. If API says no data / failure → show message
    if (success===false || !data || data.length === 0) {
      alert(message || "No complaints found.");
      return;
    }
      if (!Array.isArray(data)) {
        console.error("❌ Unexpected response format. Expected array under root.data.");
        return;
      }

      const formatted = data.map((item) => ({
        Select: (
          <Link
            to="/Transactions/FrmCompStatusUpd"
            state={{ complaintData: item }} 
          >
            {translate("Select")}
          </Link>
        ),
        comdate: new Date(item.DAT_COMPLNT_INSDATE).toLocaleDateString("en-GB"),
        compno: item.VAR_CMLTDET_CMPLNO,
        citizenname: item.VAR_COMPLNT_CUSTNAME,
        mobno: item.NUM_COMPLNT_CUSTCNTNO,
        complaint: item.VAR_COMPLNT_COMPLAINT,
        comptype: item.VAR_COMPLNTTYP_TYPE,
        compsubtype: item.VAR_COMPLSUBTYPE_SUBTUPE,
        source: item.VAR_SOURCEMST_SOURCE?.trim() || "NA",
      }));

      setComplaints(formatted);
      setSubmitted(true);
    })
    .catch((err) => {
      console.error("❌ Error fetching complaints:", err);
    })
    .finally(() => {
      setLoading(false);
    });
}}


       >
     <Form className="main-form">
     <div className="row g-3"><div className="col-12 col-md-6">
                  <Label
                    className="label1"
                    text={
                      <>
                        {" "}
                        <span>{translate("Ward")} :</span>
                        <span className="required"> *</span>{" "}
                      </>
                    }
                  />
                    <Field
                      name="ward"
                      component={InputField} type="dropdown" placeholder="ALL"
                      className="form-control"  options={wardOptions}
                    />
                    <ErrorMessage
                      name="ward"
                      component="div"
                      className="text-danger"
                    />
                 </div><div className="col-12 col-md-6">
                  <Label
                    className="label1"
                    text={
                      <>
                        {" "}
                        <span>{translate("Complaint No.")} :</span>
                       
                      </>
                    }
                  />
                    <Field
                      name="complaintNo"
                      component={InputField}
                      placeholder={translate("Enter complaint No")}
                      className="form-control"
                    //   disabled={values.receiptType === "asdated"}
                    />
                    <ErrorMessage
                      name="complaintNo"
                      component="div"
                      className="text-danger"
                    />
                  </div>
                </div> <div className="button-group">
                  <SaveButton type="submit" text={translate("Search")} />
                  {/* <SaveButton type="button" text={translate("Export to Excel")} style={{width:"150px"}}/> */}

                </div> 
               </Form></Formik>
                    {submitted ? (
        complaints.length > 0 ? (
          <Table
            headers={[
              translate("Select"),
              translate("Complaint Date"),
              translate("Complaint No."),
              translate("Citizen Name"),
              translate("Mobile No."),
              translate("Complaint"),
              translate("Complaint Type"),
              translate("Complaint SubType"),
              translate("Complaint Source"),
            ]}
            data={complaints}
            keyMapping={{
              "Select": "Select",
              "Complaint Date": "comdate",
              "Complaint No.": "compno",
              "Citizen Name": "citizenname",
              "Mobile No.": "mobno",
              "Complaint": "complaint",
              "Complaint Type": "comptype",
              "Complaint SubType": "compsubtype",
              "Complaint Source": "source",
            }}
          />
        ) : (
          <p style={{ marginTop: "1rem", color: "#999", textAlign: "center" }}>
            {translate("No record found")}
          </p>
        )
      ) : null}

                      </div>
    </div>
  )
}

export default FrmCompStatusList
