import React, { useState, useEffect } from "react";
import Label from "../../../../Components/Label/Label";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
import { useLanguage } from "../../../../Context/LanguageProvider";
import Table from "../../../../Components/Table/Table"
import { useAuth } from "../../../../Context/AuthContext";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { Link } from "react-router-dom";
  

const RptComplaintType = () => { 
  const location = useLocation();
  const deptname = location.state?.deptname;
  const departmentId = location.state?.deptid;
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const navigate = useNavigate();
    const [complaintTypeData, setComplaintTypeData] = useState([]);
    const { translate } = useLanguage();
    const { user } = useAuth();
    const depts = user?.depts;
    const ulbId = user?.ulbId;

    useEffect(() => {
      if (!ulbId || !departmentId || !depts) {
        console.error('Missing required parameters: ulbId, deptId, or depts');
        return;
      }
  
      fetchComplaintTypeSummary();
    }, [ulbId, departmentId, JSON.stringify(depts)]);

    const fetchComplaintTypeSummary = async () => {
      try {
        console.log("Params being sent:", {
          deptId: departmentId,
          orgId: Number(ulbId),
          dptConfig: depts
        });
    
        const response = await axios.get(`${API_BASE_URL}/fetchComplaintTypeStatusSummary`, {
          params: {
            deptId: departmentId,
            orgId: ulbId,
            dptConfig: depts
          }
        });
    
        const formattedData = response.data.map((item, index) => {
          const handleDeptClick = async (e) => {
            e.preventDefault(); // Stop default link navigation
        
            try {
              const subTypeResponse = await axios.get(`${API_BASE_URL}/fetchComplaintSubTypeStatusSummary`, {
                params: {
                  deptId: departmentId,
                  orgId: ulbId,
                  cmpltid: item.CMPLTTYPEID
                }
              });
        
              // Direct navigation without checking if data is empty
              navigate("/Reports/RptDeptComplaintSubType", {
                state: {
                  complaintname: item.COMPLAINT_TYPE,
                  cmpltid: item.CMPLTTYPEID,
                  deptname: deptname,
                  deptid: departmentId
                }
              });
            } catch (error) {
              console.error("Error fetching complaint sub-type summary", error);
              alert("Error fetching complaint sub-type data!");
            }
          };
    
          return {
            ...item,
            serialno: index + 1,
            selects: (
              <Link
                to="/Reports/RptDeptComplaintSubType"
                state={{
                  complaintname: item.COMPLAINT_TYPE,
                  cmpltid: item.CMPLTTYPEID,
                  deptname: deptname,
                  deptid: departmentId
                }}
                className="text-primary"
                onClick={handleDeptClick}
              >
                {item.COMPLAINT_TYPE}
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
        setComplaintTypeData(finalData);
        console.log('Fetched Complaint Type Summary:', formattedData);
      } catch (error) {
        console.error('Error fetching complaint type summary:', error);
      }
    };
    

    return (
        <div className="main">
        <Header />
        <Navbar />
        <div className="form-container">
          <HeaderLabel text={translate("Department Complaint Type")} className="header-label" />
          <hr />
          <div  className="main-form d-flex justify-content-center align-items-center">
          <Label text={<> {translate("Department")} : {deptname} </>} />
          </div>
       <Table
            headers={["Serial No","Complaint Type","Authorisation Pending", "Authorised", "Work in progress", "Closed", "Total"]}
            data={complaintTypeData}
            keyMapping={{ "Serial No":"serialno","Complaint Type": "selects", "Authorisation Pending" : "PENDINGFORAUTHORI", "Authorised":"AUTHORISED", "Work in progress" :"ASSIGNTOUSER", 
                "Closed":"CLOSED", "Total":"TOTAL"}}
          /> 
            <div className="button-group">
            <SaveButton type="button" text={translate("Back")} onClick={() => navigate(-1)} />
            </div>
        </div>
      </div>
      
  );
};
export default RptComplaintType;