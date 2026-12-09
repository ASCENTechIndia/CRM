import React, { useState, useEffect } from "react";
import Label from "../../../../Components/Label/Label";
import SaveButton from '../../../../Components/Buttons_save/Savebutton';
import Header from "../../../../HOC/Header/Header";
import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
import { useLanguage } from "../../../../Context/LanguageProvider";
import Table from "../../../../Components/Table/Table"
import { useAuth } from "../../../../Context/AuthContext";
import { Link, useNavigate  } from "react-router-dom";
import axios from "axios";
import { useLocation } from "react-router-dom";


const FrmSearchComplaintDetails = () => { 
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const [complaintSummaryData, setComplaintSummaryData] = useState([]);
    const { translate } = useLanguage();
const { state } = useLocation();
const ulbId = state?.ulbId;
// console.log("ulb",ulbId);
    const navigate = useNavigate();
    const useQuery = () => new URLSearchParams(useLocation().search);
  const query = useQuery();
    const complaintNo = query.get("compno");


   useEffect(() => {
    const fetchComplaintDetails = async () => {
      try {
        const res = await axios.get(
          `${API_BASE_URL}/getComplaintStatusLog1?complaintNo=${complaintNo}&ulbId=${ulbId}`

        );

        const formatted = res.data.data.map((item, index) => ({
          statusd: item.COMPLREGDATE,
          status: item.STATUS,
          remark: item.REMARK || "-",
        }));

        setComplaintSummaryData(formatted);
      } catch (err) {
        console.error("Error fetching complaint details:", err);
      }
    };

    if (complaintNo && ulbId) {
      fetchComplaintDetails();
    }
  }, [complaintNo, ulbId, API_BASE_URL]);
 
    return (
        <div className="main">
        <div className="form-container">
          <HeaderLabel text={translate("Complaint Details")} className="header-label" />
          <hr />
          <SaveButton type="button" text={translate("Back")} onClick={() => navigate(-1)}/>
          <div  className="main-form d-flex justify-content-center align-items-center">
<h5><Label text={<> {translate("Complaint No.")} : {complaintNo} </>} /></h5>
           </div>
          <Table
            headers={[
              "Status Date",
              "Status",
              "Remark",
            ]}  data={complaintSummaryData}
            keyMapping={{
              "Status Date": "statusd",
              "Status": "status",
              "Remark": "remark",
            }}  
          />
        </div>
      </div>
      
  );
};
export default FrmSearchComplaintDetails;