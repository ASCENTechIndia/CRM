import React, { useState, useEffect } from "react";
import Label from "../../../../Components/Label/Label";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
import { useLanguage } from "../../../../Context/LanguageProvider";
import Table from "../../../../Components/Table/Table"
import { useAuth } from "../../../../Context/AuthContext";
import { Link, useNavigate  } from "react-router-dom";
import axios from "axios";

const RptComplaintStatusList = () => { 
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const [complaintSummaryData, setComplaintSummaryData] = useState([]);
    const { translate } = useLanguage();
    const { user } = useAuth();
    const deptId = user?.deptId;
    const depts = user?.depts;
    const ulbId = user?.ulbId;
    const navigate = useNavigate();
    useEffect(() => {
      if (!ulbId || !deptId || !depts) {
        console.error('Missing required parameters: ulbId, deptId, or depts');
        return;
      }
  
      fetchComplaintStatusSummary();
    }, [ulbId, deptId, JSON.stringify(depts)]);

    const fetchComplaintStatusSummary = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/fetchComplaintStatusSummary`, {
          params: {
            userDepId: deptId,
            orgId: ulbId,
            dptConfig: depts
          }
        });

        const formattedData = response.data.map((item, index) => {
          const handleDeptClick = async (e) => {
            e.preventDefault(); // Stop default link navigation
        
            const deptId = item.DEPTID || item.DeptId || item.deptid;
            const deptName = item.DEPTENAME;
        
            try {
              const response = await axios.get(`${API_BASE_URL}/fetchComplaintTypeStatusSummary`, {
                params: {
                  deptId: deptId,
                  orgId: ulbId,
                  dptConfig: depts
                }
              });
        
              if (response.data.length === 0) {
                alert("No Record Found!");
              } else {
                // Navigate only if data is found
                navigate("/Reports/RptDeptComplaintType", {
                  state: { deptname: deptName, deptid: deptId }
                });
              }
            } catch (error) {
              console.error("Error fetching complaint type summary", error);
              alert("Error fetching complaint type data!");
            }
          };
        
          return {
            ...item,
            serialno: index + 1,
            selects: (
              <Link
                to="/Reports/RptDeptComplaintType"
                state={{ deptname: item.DEPTENAME, deptid: item.DEPTID || item.DeptId || item.deptid }}
                onClick={handleDeptClick}   className="text-primary" 
              >
                {item.DEPTENAME}
              </Link>
            ),
          };
        });
        const totalRow = {
          serialno: "", 
          selects: <strong>Total</strong>,
          PENDINGFORAUTHORI: 0,
          AUTHORISED: 0,
          ASSIGNTOUSER: 0,
          CLOSED: 0,
          TOTAL: 0
        };
    
        formattedData.forEach((item) => {
          totalRow.PENDINGFORAUTHORI += Number(item.PENDINGFORAUTHORI || 0);
          totalRow.AUTHORISED += Number(item.AUTHORISED || 0);
          totalRow.ASSIGNTOUSER += Number(item.ASSIGNTOUSER || 0);
          totalRow.CLOSED += Number(item.CLOSED || 0);
          totalRow.TOTAL += Number(item.TOTAL || 0);
        });
    
        const finalData = [...formattedData, totalRow];
        setComplaintSummaryData(finalData);
        console.log('Fetched Complaint Summary:', formattedData);
      } catch (error) {
        console.error('Error fetching complaint status summary:', error);
      }
    };

    return (
        <div className="main">
        <Header />
        <Navbar />
        <div className="form-container">
          <HeaderLabel text={translate("Complaint Status List")} className="header-label" />
          <hr />
          <Table
            headers={[
              "Serial No",
              "Department Name",
              "Authorisation Pending",
              "Authorised",
              "Work in progress",
              "Closed",
              "Total"
            ]}
            data={complaintSummaryData}
            keyMapping={{
              "Serial No": "serialno",
              "Department Name": "selects",
              "Authorisation Pending": "PENDINGFORAUTHORI",
              "Authorised": "AUTHORISED",
              "Work in progress": "ASSIGNTOUSER",
              "Closed": "CLOSED",
              "Total": "TOTAL",
            }}  
          />
        </div>
      </div>
      
  );
};
export default RptComplaintStatusList;