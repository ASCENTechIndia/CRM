import React,{useState, useEffect} from 'react'
import HeaderLabel from '../../../../Components/HeaderLabel/HeaderLabel';
import { useLanguage } from '../../../../Context/LanguageProvider';
import { Formik, Form, Field, ErrorMessage } from "formik";
import Label from '../../../../Components/Label/Label';
import { useAuth } from "../../../../Context/AuthContext";
import Table from '../../../../Components/Table/Table';
import PhotoPreview from '../../../../Components/Photopreview/PhotoPreview';
import { useLocation } from "react-router-dom";
import axios from 'axios';
import HoverImagePreview from "../../../../Components/HoverImagePreview/HoverImagePreview";

const RptSingleCompRejctDetails = () => {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
     const { translate } = useLanguage();
    const [complaintDetails, setComplaintDetails] = useState(null);
    const [rejectedData, setRejectedData] = useState([]);
    const location = useLocation();
    // const complaintData = location.state?.complaintData;
    const complaintData = JSON.parse(sessionStorage.getItem("complaintData") || "{}");
    const CMPNO = complaintData?.CMPNO;
    console.log("cmpno",CMPNO);
    const [image, setImage] = useState(""); 
    // const CMPNO0 = "CMP210600001";
    const { user } = useAuth();
    const ulbId = user?.ulbId;
    // const ulbId = "1"

    useEffect(() => {
        const fetchDetails = async () => {
          try {
            const response = await axios.get(`${API_BASE_URL}/getComplaintDetailsreject?ulbid=${ulbId}&cmpno=${CMPNO}`);
      
            console.log("API Raw Response:", response.data); 
      
            if (Array.isArray(response.data) && response.data.length > 0) {
              const complaint = response.data[0];
              setComplaintDetails(complaint);  
      
              if (complaint.IMAGE) {
                setImage(complaint.IMAGE);  
              }
            } else {
              console.warn("No complaint data found.");
            }
          } catch (error) {
            console.error("Error fetching complaint details:", error);
          }
        };
      
        fetchDetails();
      }, [ulbId,CMPNO]);
      
      useEffect(() => {
        const fetchRejectedData = async () => {
          try {
            const response = await axios.get(
              `${API_BASE_URL}/getRejectedComplaintStatus?ulbid=${ulbId}&cmpno=${CMPNO}`
            );
      
            const formattedData = response.data.map((item, index) => {
      
              return {
                ...item,
                IMAGE: item.IMAGE ? (
                  <HoverImagePreview image={item.IMAGE} />
                ) : (
                  "No Image"
                )
              };
            });
      
            setRejectedData(formattedData);
          } catch (error) {
            console.error("Error fetching rejected complaint data:", error);
          }
        };
      
        fetchRejectedData();
      }, [ulbId,CMPNO]);
      

  return (
   
       <div>
            <div className="form-container">
              <HeaderLabel
                className="headerlabel"
                text={translate("Complaint Reject Details")}
              />
              <hr /> 
              <Formik
              initialValues={{compdate:""}}>
            <Form>
            <div className="col">
        <h4> {<>{translate("Complaint Reject Details")} </>} </h4>
      </div>
      <div className="row g-4 mt-2">
  {/* Complaint No. | Customer's Name | Photo */}
  <div className="col-12 col-md-4">
  <div className="mb-3">
    <Label text={`${translate("Complaint No.")} : ${complaintDetails?.CMPLNO || "-"}`} />
  </div>
  <div className="mb-3">
    <Label text={`${translate("Name")} : ${complaintDetails?.CUSTNAME || "-"}`} />
    <Label />
  </div>
  <div className="mb-3">
    <Label text={`${translate("Address")} : ${complaintDetails?.ADDRESS || "-"}`} />
    <Label />
  </div>
  <div className="mb-3">
    <Label text={`${translate("Department")} : ${complaintDetails?.DEPT_NAME || "-"}`} />
    <Label />
  </div>
  <div className="mb-3">
    <Label text={`${translate("Compaint Type")} : ${complaintDetails?.COMPLNTTYP || "-"}`} />
    <Label />
  </div>
  <div className="mb-3">
    <Label text={`${translate("Landmark")} : ${complaintDetails?.LANDMARK || "-"}`} />
    <Label />
  </div>
 
  </div>

  <div className="col-12 col-md-4">
  <div className="mb-3">
    <Label text={`${translate("Complaint Date")} : ${complaintDetails?.COMPLAINTDT || "-"}`} />
    <Label name="compdate" />
  </div>
  <div className="mb-3">
  <Label text={`${translate("Email")} : ${complaintDetails?.EMAIL || "-"}`} />
  <Label />
  </div>
  <div className="mb-3">
    <Label text={`${translate("Mobile No.")} : ${complaintDetails?.CUSTCNTNO || "-"} `} />
    <Label />
  </div>
  <div className="mb-3">
    <Label text={`${translate("SubType")} : ${complaintDetails?.COMPLSUBTYPE || "-"}`} />
    <Label />
  </div>
  <div className="mb-3">
    <Label text={`${translate("Description")} : ${complaintDetails?.COMPL_DESC || "-"}`} />
    <Label />
  </div>
  
  </div>
  <div className="col-12 col-md-4 d-flex justify-content-center align-items-start">
    <PhotoPreview  image={image} />
  </div>
</div>

</Form>
</Formik>
<div >
    <Table
     headers={[ "Status Date","Status","Remark","Image(jpg,png)" ]}
      keyMapping={{
       "Status Date":"COMPLREGDATE","Status":"STATUS","Remark":"REMARK","Image(jpg,png)":"IMAGE"  }}
       
       data={rejectedData}/>
</div>
              </div>
        </div>
  
  )
}

export default RptSingleCompRejctDetails;