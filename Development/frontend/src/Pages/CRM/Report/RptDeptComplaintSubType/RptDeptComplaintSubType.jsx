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

  

const RptDeptComplaintSubType = () => { 
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const location = useLocation();
    console.log("location", location.state)
    const complainttype = location.state?.complaintname;
    const deptid = location.state?.deptid;
    const deptname = location.state?.deptname;
    const navigate = useNavigate();
    const { translate } = useLanguage();
    const { user } = useAuth();
    const ulbId = user?.ulbId;
    const cmpltid  = location.state?.cmpltid;
    const [complaintSubTypeData, setComplaintSubTypeData] = useState([]);

    useEffect(() => {
      if (!ulbId || !deptid ) {
        console.error('Missing required parameters: ulbId, deptId, or depts');
        return;
      }
  
      fetchComplaintSubTypeSummary();
    }, [ulbId, deptid]);

    const fetchComplaintSubTypeSummary = async () => {
      try {
       
        const response = await axios.get(`${API_BASE_URL}/fetchComplaintSubTypeStatusSummary`, {
          params: {
            deptId: deptid,
            deptComplaintTypeId: cmpltid,
            orgId: ulbId,

          }
        });
      
        const formattedData = response.data.map((item, index) => ({
          ...item,
          serialno: index + 1,
        }));

        const totalRow = {
          serialno: "", 
          COMPLAINT_SUBTYPE: <strong>Total</strong>,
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
        setComplaintSubTypeData(finalData);
        console.log('Fetched Complaint Type Summary:', formattedData);
      } catch (error) {
        console.error('Error fetching complaint status summary:', error);
      }
    };

    return (
        <div className="main">
        <Header />
        <Navbar />
        <div className="form-container">
          <HeaderLabel text={translate("Department Complaint Type")} className="header-label" />
          <hr />
                  <div  className="main-form row d-flex justify-content-center align-items-center">
                  <Label text={<> {translate("Department")} : {deptname} </>} />
                  <Label text />
                  <Label text={<> {translate("Complaint Type")} : {complainttype}</>} />
                  <Label text />
                  </div>
       <Table
            headers={["Serial No","Complaint SubType","Authorisation Pending", "Authorised", "Work in progress", "Closed", "Total"]}
            data={complaintSubTypeData}
            keyMapping={{ "Serial No":"serialno","Complaint SubType": "COMPLAINT_SUBTYPE", "Authorisation Pending" : "PENDINGFORAUTHORI", "Authorised":"AUTHORISED", "Work in progress" :"ASSIGNTOUSER", 
                "Closed":"CLOSED", "Total":"TOTAL"}}
          /> 
           <div className="button-group">
           <SaveButton type="button" text={translate("Back")} onClick={() => navigate(-1)} />
           </div>
        </div>
      </div>
      
  );
};
export default RptDeptComplaintSubType;