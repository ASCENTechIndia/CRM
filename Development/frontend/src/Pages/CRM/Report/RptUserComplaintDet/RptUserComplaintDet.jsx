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

const RptUserCompDet = () => { 
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const { translate } = useLanguage();
    const { user } = useAuth();
    const ulbId = user?.ulbId;
    const deptIds = user?.depts;
    const dept = user?.deptId;
    const[wardOptions, setWardOptions] = useState([]);
    const[userOptions, setUserOptions] = useState([]);
     const today = new Date();
          const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const [fromdate, setFromdate] = useState(firstDayOfMonth);
    const [todate, setTodate] = useState(null);
    const [usercomplaintdata, setusercomplaintdata] = useState([]);
    const formatDate = (date) => {
      if (!date) return "";
      const d = new Date(date);
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    };

    useEffect(() => {
      if (ulbId) {
        axios
          .get(`${API_BASE_URL}/fetchWards?ulbId=${ulbId}`)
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
      if (ulbId && deptIds) {
        axios
          // .get(`${API_BASE_URL}/fetchUsersByDept?ulbId=${ulbId}&deptIds=${dept}`)
          .get(`${API_BASE_URL}/fetchUsersByulb?ulbId=${ulbId}`)
          .then(response => {
            const options = response.data.map(item => ({
              label: item.VAR_USER_USERNAME,
              value: item.NUM_USER_USERID
            }));
            setUserOptions(options);
          })
          .catch(error => {
            console.error('Error fetching user list:', error);
          });
      }
    }, [ulbId,deptIds]);

    const fetchuserComplaint = async (values) => {
      try {
        const {user, fromdate, todate } = values;
    
        // Prepare only the actual API params
        const params = {
          fromDate: formatDate(fromdate),
          toDate: formatDate(todate),
          ulbId,
        };
    
        const response = await axios.get(`${API_BASE_URL}/fetchUserComplaintSummary`, {
          params,
        });
 
        let filteredData = response.data;
    
        if (user) {
          filteredData = filteredData.filter((item) => item.USERID === user);
        }
    
        // if (ward) {
        //   filteredData = filteredData.filter((item) => item.WARDID === ward); // Make sure WARDID field exists
        // }
    
        const formattedData = filteredData.map((item, index) => ({
          ...item,
          srno: index + 1,
        }));
    
        setusercomplaintdata(formattedData);
      } catch (error) {
        console.error("Error fetching logs:", error);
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
          const worksheetData = usercomplaintdata.map((item, index) => ({
            "Serial No.": index + 1,
            "User Id": item.USERID,
            "UserName": item.USERNAME,
            "Pending": item.PENDING,
            "Closed": item.CLOSED,
            "Total": item.TOTAL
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
          XLSX.utils.book_append_sheet(workbook, worksheet, "Complaints Details");
          const formattedFromDate = formattedDate(fromdate); 
          const formattedToDate = formattedDate(todate);    
        
          const fileName = `ComplaintDetails${formattedFromDate}To${formattedToDate}.xlsx`;
        
          XLSX.writeFile(workbook, fileName);
        };

    return (
        <div className="main">
        <Header />
        <Navbar />
        <div className="form-container">
          <HeaderLabel text={translate("वापरकर्ता तक्रार तपशील")} className="header-label" />
          <hr />
          <Formik 
          initialValues={{fromdate:firstDayOfMonth,todate:""}}
          validationSchema={ValidationSchemas(translate).rptcomplaintdet}
          onSubmit={fetchuserComplaint}>
            {({ setFieldValue }) => (
        <Form className="main-form">
        {/* First Row: Ward and Select User */}
        <div className="row justify-content-center mb-4">
          <div className="col-12 col-md-4 mb-3">
            <Label className="mb-3" text={<>{translate("Ward")} : <span className="required">*</span> </>} />
            <Field name="ward" type="dropdown" component={InputField} options={wardOptions} placeholder="ALL"/>
            {/* <ErrorMessage name="ward" component="div" className="text-danger" /> */}
          </div>
          <div className="col-12 col-md-4 mb-3">
            <Label className="mb-3" text={<>{translate("Select User")} : <span className="required">*</span> </>} />
            <Field name="user" type="dropdown" component={InputField} options={userOptions} placeholder="ALL USERS"/>
          </div>
        </div>
      
        {/* Second Row: From Date and To Date */}
        <div className="row justify-content-center mb-4">
          <div className="col-12 col-md-4 mb-3">
            <Label className="mb-3" text={<>{translate("From Date")} : <span className="required">*</span> </>} />
            <CalendarIcon
              name="fromdate"
              setSelectedDate={(date) => {
                setFromdate(date);
                setFieldValue("fromdate", date);
              }}
              selectedDate={fromdate}
              placeholder="DD/MM/YYYY"
            />
            <ErrorMessage name="fromdate" component="div" className="text-danger mt-4" />
          </div>
          <div className="col-12 col-md-4 mb-3">
            <Label className="mb-3" text={<>{translate("To Date")} : <span className="required">*</span></>} />
            <CalendarIcon
              name="todate"
              autoSelectToday={true}
              setSelectedDate={(date) => {
                setTodate(date);
                setFieldValue("todate", date);
              }}
              selectedDate={todate}
              placeholder="DD/MM/YYYY"
            />
            <ErrorMessage name="todate" component="div" className="text-danger mt-4" />
          </div>
        </div>
      
        {/* Button Group */}
        <div className="button-group text-center">
          <SaveButton type="submit" text={translate("Submit")} />
        </div>
      </Form>
      
            )}
          </Formik>

            {usercomplaintdata.length>0 &&(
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
            headers={["Serial No.","User Id", "UserName", "Pending", "Closed", "Total"]}
            data={usercomplaintdata}
            keyMapping={{ "Serial No.": "srno", "User Id" : "USERID", "UserName":"USERNAME", "Pending" :"PENDING", 
                "Closed":"CLOSED", "Total":"TOTAL"}}
          /> </>)}
        </div>
      </div>
      
  );
};
export default RptUserCompDet;