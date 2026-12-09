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
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';


const FrmCompListWise = () => { 
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const { translate } = useLanguage();
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const complaintData = location.state?.complaintData;
    const CMPNO = complaintData?.CMPNO;
  const [complaintdetailsData, setComplaintdetailsData] = useState([]);
  
  useEffect(() => {
    const fetchComplaintDetails = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/getComplaintDetails_t`, {
          params: {
            cmpno:CMPNO
          }
        });
  
        const dataArray = [response.data];
  
        const dataWithSerial = dataArray.map((item, index) => ({
          ...item,
          "sr.no": index + 1 // add serial number
        }));
  
        setComplaintdetailsData(dataWithSerial);  // update state
      } catch (error) {
        console.error("Error fetching complaint details:", error);
      }
    };
  
    fetchComplaintDetails();
  }, []);
  console.log("complaintdetailsData:", complaintdetailsData);

   const exportToPDF = () => {
        const doc = new jsPDF('landscape');
        
        autoTable(doc, {
          head: [[
            "Serial No.", "Complaint No.", "Complaint Date", "Complaint Time", "Name", 
            "Mobile No.", "Address", "Description", "Department", "Type", "SubType", 
            "Status", "Attain Date", "Attain Time", "Remark", "Ward"
          ]],
          body: complaintdetailsData.map(item => ([
            item["sr.no"],
            item.CMPNO,
            item.REGDT,
            item.COMPLTIME,
            item.CUSTNM,
            item.CUSTNO,
            item.ADDRESS,
            item.CMPDESC,
            item.DEPTNM,
            item.CMPTYPE,
            item.CMPSUBTYPE,
            item.CMPSTATUS,
            item.ATTAINDATE,
            item.ATTAINTIME,
            item.COMPLREMARK,
            item.PRABHAG_NAME
          ])),
          styles: { fontSize: 7 },
          headStyles: { fillColor: [22, 160, 133] }, // Optional
        });
      
        doc.save('complaint-details.pdf');
      };
      const handleDownload = () => {
            const worksheetData = complaintdetailsData.map((item, index) => ({
              "Serial No.": index + 1,
              "Complaint No.": item.CMPNO,
              "Complaint Date": item.REGDT,
              "Complaint Time": item.COMPLTIME,
              "Name": item.CUSTNM,
              "Mobile No.": item.CUSTNO,
              "Address": item.ADDRESS,
              "Description": item.CMPDESC,
              "Department": item.DEPTNM,
              "Type": item.CMPTYPE,
              "SubType": item.CMPSUBTYPE,
              "Status" : item.CMPSTATUS,
              "Attain Date": item.ATTAINDATE,
              "Attain Time": item.ATTAINTIME,
              "Remark": item.COMPLREMARK,
              "Ward": item.PRABHAG_NAME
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

          const fileName = `Complaint-Details.xlsx`;
                  
          XLSX.writeFile(workbook, fileName);
          };
      
    return (
        <div className="main">
        <Header />
        <Navbar />
        <div className="form-container">
          <HeaderLabel text={translate("Complaint Details")} className="header-label" />
          <hr />
          <div className="button-group">
                <SaveButton
                  type="button"
                  text={translate("Export to Excel")}
                  style={{ width: "150px" }}
                  onClick={handleDownload}
                />
                <SaveButton   style={{ width: "150px" }} type="button" text={translate("Export to PDF")}   onClick={exportToPDF} />
              </div>
          <Table
            headers={["Serial No.","Complaint No.","Complaint Date", "Complaint Time",  "Name", "Mobile No.", "Address", "Description", "Department","Complaint Type","Complaint SubType", "Complaint Status",
              "Attain Date", "Attain Time", "Remark", "Ward"
            ]}
            data={complaintdetailsData}
            keyMapping={{ "Serial No.": "sr.no","Complaint No.":"CMPNO", "Complaint Date" : "REGDT", "Complaint Time":"COMPLTIME", "Name" :"CUSTNM", 
                "Mobile No.":"CUSTNO", "Address":"ADDRESS","Description":"CMPDESC", "Department":"DEPTNM", "Complaint Type":"CMPTYPE", "Complaint SubType":"CMPSUBTYPE",  "Complaint Status" :"CMPSTATUS",
             "Attain Date":"ATTAINDATE","Attain Time":"ATTAINTIME","Remark":"COMPLREMARK","Ward":"PRABHAG_NAME" }}
          /> 
          <div className="button-group">
          <SaveButton type="button" text={translate("Back")}   onClick={() => navigate(-1)}  />
        </div>
        </div>
      </div>
      
  );
};
export default FrmCompListWise;