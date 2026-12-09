import React, { useState, useEffect } from "react";
import Label from "../../../../Components/Label/Label";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
import { useLanguage } from "../../../../Context/LanguageProvider";
import { Formik, Form, Field, ErrorMessage } from "formik";
import Table from "../../../../Components/Table/Table"
import { ValidationSchemas } from "../../../../HOC/Validation/Validation";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import CalendarIcon from "../../../../Components/Calendar/CalendarIcon"
import InputField from "../../../../Components/InputField/InputField";
import axios from "axios";

const RptWebSerLog = () => { 
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const { translate } = useLanguage();
    const [userOptions, setUserOptions] = useState([]);
    const [methodsOptions, setMethodsOptions] = useState([]);
    const [fromdate, setFromDate] = useState(null);
    const [todate, setToDate] = useState(null);  
    const [webserlogdata, setwebserlogdata] = useState([]);

    useEffect(() => {
      axios.get(`${API_BASE_URL}/fetchWebServiceUserIds`)
        .then(response => {
          const options = response.data.map(user => ({
            label: user.VAR_WEBSERVICE_USERID,
            value: user.VAR_WEBSERVICE_USERID
          }));
          setUserOptions(options);
        })
        .catch(error => {
          console.error("Error fetching user IDs:", error);
        });
        axios.get(`${API_BASE_URL}/fetchWebServiceMethodNames`)
        .then(response => {
          const options = response.data.map(user => ({
            label: user.VAR_WEBSERVICE_METHODNAME,
            value: user.VAR_WEBSERVICE_METHODNAME
          }));
          setMethodsOptions(options);
        })
        .catch(error => {
          console.error("Error fetching user IDs:", error);
        });
    }, []);

    const formatDate = (date) => {
      if (!date) return "";
      const d = new Date(date);
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    };

    const formatDateTime = (dateString) => {
      const date = new Date(dateString);
      const day = String(date.getDate()).padStart(2, "0");
      const month = String(date.getMonth() + 1).padStart(2, "0"); // Months start from 0
      const year = date.getFullYear();
      const hours = String(date.getHours()).padStart(2, "0");
      const minutes = String(date.getMinutes()).padStart(2, "0");
    
      return `${day}-${month}-${year} ${hours}:${minutes}`;
    };
    
    const fetchwebServicelog = async (values) => {
      try {
        const {userId, method, fromdate, todate } = values;
        const response = await axios.get(`${API_BASE_URL}/fetchWebServiceLogs`, {
          params: {
            fromDate: formatDate(fromdate),
            toDate: formatDate(todate),
            userId,
            methodName:method,
          },
        });
    
        console.log("Fetched Data:", response.data);
        const formattedData = response.data.map((item) => ({
          ...item,
          XDATE: formatDateTime(item.XDATE), 
        }));
    
        setwebserlogdata(formattedData);
      } catch (error) {
        console.error("Error fetching logs:", error);
      }
    };
  
    return (
        <div className="main">
        <Header />
        <Navbar />
        <div className="form-container">
          <HeaderLabel text={translate("Web Service Log Details")} className="header-label" />
          <hr />
          <Formik 
          initialValues={{userId:"",method:"",fromdate:null,todate:null}}
          validationSchema={ValidationSchemas(translate).webservice}
          onSubmit={fetchwebServicelog}>
            {({ setFieldValue }) => (
              <Form className="main-form ">
                <div className="row  justify-content-center mb-3 gy-3" style={{gap:"25px"}}>
                <div className="col-12 col-md-4">
                  <Label className="mb-3" text={<> {translate("From Date")} : <span className="required">*</span> </>}/>
                  <CalendarIcon 
                  autoSelectToday={true}
                    name="fromdate"
                    setSelectedDate={(date) => {
                      setFromDate(date);
                      setFieldValue("fromdate", date);
                    }}
                    selectedDate={fromdate}
                    placeholder="DD/MM/YYYY"
                  />
                    <ErrorMessage name="fromdate" component="div" className="text-danger mt-4" />
                </div>
                <div className="col-12 col-md-4">
                <Label className="mb-3" text={<>{translate("To Date")} : <span className="required">*</span></> }/>
                  <CalendarIcon
                  autoSelectToday={true}
                    name="todate"
                    setSelectedDate={(date) => {
                      setToDate(date);
                      setFieldValue("todate", date);
                    }}
                    selectedDate={todate}
                    placeholder="DD/MM/YYYY"
                  />
                    <ErrorMessage name="todate" component="div" className="text-danger mt-4" />
                  </div>
                  </div>
                  <div className="row mt-4 justify-content-center mb-3 gy-3" style={{gap:"25px"}}>
                  <div className="col-12 col-md-4">
                <Label className="mb-3" text={<>{translate("User's ID")} : <span className="required">*</span> </>} />            
                  <Field name="userId" type="dropdown" component={InputField} options={userOptions}/>
                    <ErrorMessage name="userId" component="div" className="text-danger" />
                </div>
                <div className="col-12 col-md-4" style={{marginTop:"52px"}}>
                  <Field name="method" type="dropdown" component={InputField}  options={methodsOptions}/>
                    <ErrorMessage name="method" component="div" className="text-danger" />
                </div>
                </div>
                <div className="button-group">
              <SaveButton type="submit" text={translate("Submit")}/>
            </div>
              </Form>
            )}
          </Formik>
          {webserlogdata.length > 0 && (
          <Table
            headers={["User's ID","Method", "Request String", "Date"]}
            data={webserlogdata}
            keyMapping={{ "User's ID": "USERID", "Method" : "METHODNAME", "Request String":"REQSTR", "Date" :"XDATE"}}
          />)}
        </div>
      </div>
      
  );
};
export default RptWebSerLog;