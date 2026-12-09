import React, { useState, useEffect } from "react";
import Label from "../../../../Components/Label/Label";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
import { useLanguage } from "../../../../Context/LanguageProvider";
import { Formik, Form, Field, ErrorMessage } from "formik";
import Table from "../../../../Components/Table/Table"
import { ValidationSchemas } from "../../../../HOC/Validation/Validation";
import { useAuth } from "../../../../Context/AuthContext";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import CalendarIcon from "../../../../Components/Calendar/CalendarIcon"
import InputField from "../../../../Components/InputField/InputField";
import axios from "axios";
import * as XLSX from 'xlsx';
import apiService from "../../../../../apiService";


const RptComplaintClosedDet = () => { 
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const { translate } = useLanguage();
    const [fromDate, setFromDate] = useState(null);
    const [toDate, setToDate] = useState(null);  
      const { user } = useAuth();
    const ulbId = user?.ulbId;
    const depts = user?.depts;
    const [wardOptions, setWardOptions] = useState([]);
    const [closedComplaintdata, setClosedComplaintdata] = useState([]);

    useEffect(() => {
      if (ulbId) {
        apiService
          .get(`fetchWardList`,{ulbId:ulbId})
          .then(response => {
            const options = response.data.map(item => ({
              label: item.VAR_WARD_NAME,
              value: item.NUM_WARD_ID
            }));
            setWardOptions(options);
          })
          .catch(error => {
            console.error('Error fetching ward list:', error);
          });
      }
    }, [ulbId]);
    const formatDate = (date) => {
      if (!date) return "";
      const d = new Date(date);
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    };
    
    const fetchClosedComplaints = async (values) => {
      try {
        const { ward, fromdate, todate } = values;
        const prabhagIds = ward ||"";
        const dptConfig = depts;
    
      const response = await axios.get(`${API_BASE_URL}/fetchClosedComplaintDetails`, {
  params: {
    fromDate: formatDate(fromdate),
    toDate: formatDate(todate),
    ulbId,
    prabhagIds,
    dptConfig,
  },
});

    
        console.log("Fetched Data:", response.data);

        const processedData = response.data.map((item, index) => {
          const compDate = new Date(item.COMPDATE);
          const closeDate = new Date(item.COMP_CLOSEDATE);
          const diffInMs = closeDate - compDate;
    
          const diffInMins = Math.floor(diffInMs / (1000 * 60));
          const diffInHours = Math.floor(diffInMins / 60);
          const mins = diffInMins % 60;
    
          let tat = "";
          if (diffInHours >= 24) {
            const days = Math.floor(diffInHours / 24);
            const hrs = diffInHours % 24;
            tat = `${days} DAY${days > 1 ? 'S' : ''} ${hrs} HRS ${mins} MINS`;
          } else if (diffInHours > 0) {
            tat = `${diffInHours} HRS ${mins} MINS`;
          }  else if (mins > 0) {
            tat = `${mins} MINS`;
          }
    
          return {
            ...item,
            sr: index + 1,
            COMPDATE: formatDate(item.COMPDATE),
            COMP_CLOSEDATE: formatDate(item.COMP_CLOSEDATE),
            tat
          };
        });
    
        setClosedComplaintdata(processedData);
      } catch (error) {
        console.error("Error fetching complaints:", error);
      }
    };

    const formattedDate = (date) => {
      const d = new Date(date);
      return d.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }).replace(/ /g, '-'); 
    };

    const handleDownload = () => {
      const worksheetData = closedComplaintdata.map((item, index) => ({
        "Serial No.": index + 1,
        "Ward": item.PRABHAG_NAME,
        "Complaint No.": item.CMPNO,
        "Name": item.CUSTNM,
        "Description": item.CMPDESC,
        "Department": item.DEPTNM,
        "Complaint Type": item.CMPTYPE,
        "SubType": item.CMPSUBTYPE,
        "Complaint Date": item.COMPDATE,
        "Close Date": item.COMP_CLOSEDATE,
        "TAT": item.tat
      }));
    
      const worksheet = XLSX.utils.json_to_sheet(worksheetData);
      const columnCount = Object.keys(worksheetData[0] || {}).length;
      const columnWidth = 25;
      worksheet['!cols'] = Array(columnCount).fill({ wch: columnWidth });
      Object.keys(worksheet).forEach((cell) => {
        if (cell[0] === '!') return; 
        worksheet[cell].s = {
          alignment: {
            horizontal: "center",
            vertical: "center"
          }
        };
      });
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Closed Complaints");
    const formattedFromDate = formattedDate(fromDate); 
    const formattedToDate = formattedDate(toDate);    
            
    const fileName = `ClosedComplaintDetails${formattedFromDate}To${formattedToDate}.xlsx`;
            
    XLSX.writeFile(workbook, fileName);
    };

    return (
        <div className="main">
        <Header />
        <Navbar />
        <div className="form-container">
          <HeaderLabel text={translate("Complaints Closed Details")} className="header-label" />
          <hr />
          <Formik 
          initialValues={{ward:"",fromdate:null,todate:null}}
          // validationSchema={ValidationSchemas(translate).complaintclosed}
          onSubmit={fetchClosedComplaints} >
            {({ setFieldValue }) => (
              <Form className="main-form ">
                <div className="row justify-content-center mb-3 gy-3" style={{gap:"25px"}}>
                <div className="col-12 col-md-4">
                <Label className="mb-3" text={<>{translate("Ward")} : <span className="required">*</span> </>} />            
                  <Field name="ward" type="dropdown" component={InputField} options={wardOptions} placeholder="ALL"/>
                    <ErrorMessage name="ward" component="div" className="text-danger" />
                </div>

                    <div className="col-12 col-md-3">
                  <Label className="mb-3" text={<> {translate("From Date")} : <span className="required">*</span> </>}/>
                  <CalendarIcon 
                    autoSelectFirstOfMonth={true}
                     name="fromdate"
                    setSelectedDate={(date) => {
                      setFromDate(date);
                      setFieldValue("fromdate", date);
                    }}
                    selectedDate={fromDate}
                    placeholder="DD/MM/YYYY"
                  />
                    <ErrorMessage name="fromdate" component="div" className="text-danger mt-4" />
                </div>
                <div className="col-12 col-md-3">
                <Label className="mb-3" text={<>{translate("To Date")} : <span className="required">*</span></> }/>
                  <CalendarIcon
                  autoSelectToday={true}
                    name="todate"
                    setSelectedDate={(date) => {
                      setToDate(date);
                      setFieldValue("todate", date);
                    }}
                    selectedDate={toDate}
                    placeholder="DD/MM/YYYY"
                  />
                    <ErrorMessage name="todate" component="div" className="text-danger mt-4" />
                  </div>
                  </div>
                <div className="button-group">
              <SaveButton type="submit" text={translate("Search")} style={{marginBottom:"0px"}}  />
            </div>
              </Form>
            )}
          </Formik>

          {closedComplaintdata.length > 0 && (
            <>
            <div style={{
            display: "flex",
            justifyContent: "center",  
            alignItems: "center",      
            height: "7vh",          
            marginTop: 0,
          }}>
        <SaveButton type="button" text={translate("Export to Excel")} onClick={handleDownload} style={{width:"150px"}}/>
          </div>
          <Table
            headers={["Serial No.","Ward", "Complaint No.", "Name", "Description", "Department","Complaint Type", "SubType", "Complaint Date",  "Close Date", "TAT"]}
            data={closedComplaintdata}
            keyMapping={{
              "Serial No.": "sr",
              "Ward": "PRABHAG_NAME",
              "Complaint No.": "CMPNO",
              "Name": "CUSTNM",
              "Description": "CMPDESC",
              "Department": "DEPTNM",
              "Complaint Type": "CMPTYPE",
              "SubType": "CMPSUBTYPE",
              "Complaint Date": "COMPDATE",
              "Close Date": "COMP_CLOSEDATE",
              "TAT": "tat"
            }}
            
          /> </> )}
        </div>
      </div>
      
  );
};
export default RptComplaintClosedDet;