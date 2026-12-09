import React, { useState, useEffect } from "react";
import Label from "../../../../Components/Label/Label";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
import { useLanguage } from "../../../../Context/LanguageProvider";
import * as XLSX from 'xlsx';
import Table from "../../../../Components/Table/Table"
import axios from "axios";
import { useAuth } from "../../../../Context/AuthContext";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";


const RptGrievance = () => { 
  
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const { translate } = useLanguage();
    const { user } = useAuth();
    const ulbId = user?.ulbId;
    const [grievanceData, setGrievanceData] = useState([]);

    const fetchGrievancereport = async () => {
      try {
        const response = await axios.get(
          `${API_BASE_URL}/getComplaintDepartmentStats?ulbId=${ulbId}`
        );
  
        const formattedData = response.data.map((item, index) => {
          return {
            ...item,
            serialno: index + 1,
          };
        });
  
        const totalRow = {
          serialno: '',
          DEPTNAME: <strong>Total</strong>,
          TOTAL_CNT: 0,
          PENDING_FOR_ASSIGN: 0,
          ASSIGNED: 0,
          WIP: 0,
          CLOSED: 0,
        };
  
        formattedData.forEach((item) => {
          totalRow.PENDING_FOR_ASSIGN += Number(item.PENDING_FOR_ASSIGN || 0);
          totalRow.ASSIGNED += Number(item.ASSIGNED || 0);
          totalRow.WIP += Number(item.WIP || 0);
          totalRow.CLOSED += Number(item.CLOSED || 0);
          totalRow.TOTAL_CNT += Number(item.TOTAL_CNT || 0);
        });
  
        const finalData = [...formattedData, totalRow];
        setGrievanceData(finalData);
        console.log('Fetched Complaint Summary:', formattedData);
      } catch (error) {
        console.error('Error fetching complaint status summary:', error);
      }
    };
  
    useEffect(() => {
      fetchGrievancereport();
    }, [ulbId]);

    
    const formattedDate = (date) => {
      const d = new Date(date);
      return d.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }).replace(/ /g, '-'); 
    };

    const handleDownload = () => {
      const dataWithoutTotal = grievanceData.filter(item => item.serialno !== '');      const worksheetData = dataWithoutTotal.map((item) => ({
        "Serial No.": item.serialno,
        "Department Name": item.DEPTNAME,
        "Total Complaint": item.TOTAL_CNT,
        "Pending Complaint": item.PENDING_FOR_ASSIGN,
        "Work Assigned": item.ASSIGNED,
        "Closed Complaint": item.CLOSED,
      }));
    
      // Calculate totals for each column
      const totalRow = {
        "Serial No.": "",
        "Department Name": "Total",  // Leave blank since it's not needed for the total row
        "Total Complaint": worksheetData.reduce((sum, item) => sum + item["Total Complaint"], 0),
        "Pending Complaint": worksheetData.reduce((sum, item) => sum + item["Pending Complaint"], 0),
        "Work Assigned": worksheetData.reduce((sum, item) => sum + item["Work Assigned"], 0),
        "Closed Complaint": worksheetData.reduce((sum, item) => sum + item["Closed Complaint"], 0),
      };
    
      // Add the total row to the worksheet data (only once)
      worksheetData.push(totalRow);
    
      const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    
      // Set column widths for a cleaner look in Excel
      const columnCount = Object.keys(worksheetData[0] || {}).length;
      const columnWidth = 25;  // Adjust this as needed
      worksheet['!cols'] = Array(columnCount).fill({ wch: columnWidth });
    
      // Apply styles to each cell in the worksheet
      Object.keys(worksheet).forEach((cell) => {
        if (cell[0] === '!') return;  // Skip metadata keys
    
        const cellCopy = { ...worksheet[cell] };
        cellCopy.s = {
          alignment: {
            horizontal: "center",
            vertical: "center",
          },
        };
        worksheet[cell] = cellCopy;  // Set the modified cell back
      });
    
      // Create a new workbook and append the worksheet
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Complaints Details");
    
      // Get the current date for file name
      const today = new Date();
      const formattedFromDate = formattedDate(today);
    
      const fileName = `ComplaintDetails${formattedFromDate}.xlsx`;
    
      // Write the file
      XLSX.writeFile(workbook, fileName);
    };
    
    

    return (
        <div className="main">
        <Header />
        <Navbar />
        <div className="form-container">
          <HeaderLabel text={translate("Grievance Report")} className="header-label" />
          <hr />
          <SaveButton type="button" text={translate("Export to Excel")} onClick={handleDownload} style={{width:"150px"}}/> 
          <Table 			
            headers={["Sr. No.","Department Name", "Total Complaint", "Pending Complaint", "Work Assigned", "Closed Complaint"]}
            data={grievanceData}
            keyMapping={{ "Sr. No.": "serialno", "Department Name" : "TYPENAME", "Total Complaint":"TOTAL_CNT", "Pending Complaint" :"WIP", 
                "Work Assigned":"ASSIGNED", "Closed Complaint":"CLOSED"}}
          />
        </div>
      </div>
      
  );
};
export default RptGrievance;