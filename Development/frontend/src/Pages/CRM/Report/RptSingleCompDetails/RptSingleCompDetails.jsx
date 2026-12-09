import React,{useState,useEffect} from 'react'
import Header from '../../../../HOC/Header/Header';
import HeaderLabel from '../../../../Components/HeaderLabel/HeaderLabel';
import Navbar from '../../../../HOC/Navbar/Navbar';
import { useLanguage } from '../../../../Context/LanguageProvider';
import { Formik, Form, Field, ErrorMessage } from "formik";
import Label from '../../../../Components/Label/Label';
import { ValidationSchemas } from '../../../../HOC/Validation/Validation';
import Table from '../../../../Components/Table/Table';
import PhotoPreview from '../../../../Components/Photopreview/PhotoPreview';
import { useLocation } from "react-router-dom";
import axios from 'axios';
import { useAuth } from "../../../../Context/AuthContext";
import HoverImagePreview from "../../../../Components/HoverImagePreview/HoverImagePreview";


const RptSingleCompDetails = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
     const { translate } = useLanguage();
    const [preview, setPreview] = useState(false);
      const {user}=useAuth();
      const ulbId=user?.ulbId;
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const cmpno = searchParams.get("cmpno");
    const [complaintData, setComplaintData] = useState(null);
    // console.log("cno",cmpno);
        const [image, setImage] = useState(""); 
    const [statusLog, setStatusLog] = useState([]);

// console.log("ulb",ulbId);
 
useEffect(() => {
  if (!cmpno) return;

  // ✅ Fetch complaint details
  axios
    .get(`${API_BASE_URL}/getComplaintDetails_tr?complaintNo=${cmpno}&orgId=${ulbId}`)
    .then((res) => {
      if (res.data && res.data.length > 0) {
        setComplaintData(res.data[0]);
        if (res.data[0].IMAGE) {
          setImage(res.data[0].IMAGE);
        }
      }
    })
    .catch((err) => {
      console.error("❌ Failed to fetch complaint details", err);
    });
}, [cmpno, ulbId]); // ✅ You might want to also depend on ulbId


useEffect(() => {
  if (!cmpno) return;

  axios
    .get(`${API_BASE_URL}/getComplaintStatusLog?complaintNo=${cmpno}&orgId=${ulbId}`)
    .then((ress) => {
      if (ress.data) {
      const formattedLog = ress.data.map((item) => {
  const imageString = item.image || "";
  console.log("🖼️ Raw Image:", imageString);

  let cleanedImage = imageString
    .replace(/^data:image\/[a-zA-Z]+;base64,/, "")
    .replace(/^dataapplication\/pdfbase64/, "");

  const isPDF = imageString.includes("application/pdf");
  const isImage =
    imageString.startsWith("data:image/jpeg;base64") ||
    imageString.startsWith("data:image/png;base64");

  let imageElement = "No Image";

  if (isPDF) {
    const pdfDataUrl = `data:application/pdf;base64,${cleanedImage}`;
    imageElement = (
      <p
        // href={pdfDataUrl}
        // download={`complaint_attachment_${item.complregdate || "file"}.pdf`}
        // style={{ color: "#007bff", textDecoration: "underline", cursor: "pointer" }}
        title="Click to download PDF"
      >
         PDF
      </p>
    );
  } else if (isImage) {
    const imgUrl = `data:image/jpeg;base64,${cleanedImage}`;
    imageElement = (
      <img
        src={imgUrl}
        alt="Preview"
        style={{
          width: "40px",
          height: "40px",
          objectFit: "cover",
          border: "1px solid #ccc",
          borderRadius: "4px",
        }}
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = "/default-image-icon.png";
        }}
      />
    );
  }

  return {
    stsdate: item.complregdate,
    status: item.status,
    remark: item.remark || "-",
    image: imageElement,
  };
});

        setStatusLog(formattedLog);
      }
    })
    .catch((err) => {
      console.error("❌ Failed to fetch complaint status log", err);
    });
}, [cmpno, ulbId]);

  return (
    <div>
      <div className="form-container">
        <HeaderLabel
          className="headerlabel"
          text={translate("Complaint Details")}
        />
        <hr />
        <Formik>
          <Form>
            <div className="col">
              <h4>{translate("Complaint Details")}</h4>
            </div>
            <div className="row g-4 mt-2">
              {/* Complaint No. | Customer's Name | Photo */}
              <div className="col-12 col-md-4">
                <div className="mb-4">
                  <Label text={`${translate("Complaint No.")} : ${complaintData?.CMPLNO || ''}`} />
                </div>
                <div className="mb-4">
                  <Label text={`${translate("Name")} : ${complaintData?.CUSTNAME || ''}`} />
                </div>
                <div className="mb-4">
                  <Label text={`${translate("Address")} : ${complaintData?.ADDRESS || ''}`} />
                </div>
                <div className="mb-4">
                  <Label text={`${translate("Department")} : ${complaintData?.DEPT_NAME || ''}`} />
                </div>
                <div className="mb-4">
                  <Label text={`${translate("Compaint Type")} : ${complaintData?.COMPLNTTYP || ''}`} />
                </div>
                <div className="mb-4">
                  <Label text={`${translate("Landmark")} : ${complaintData?.LANDMARK || ''}`} />
                </div>
              </div>

              <div className="col-12 col-md-4">
                <div className="mb-4">
                  <Label text={`${translate("Complaint Date")} : ${complaintData?.COMPLAINTDT || ''}`} />
                </div>
                <div className="mb-4">
                  <Label text={`${translate("Email")} : ${complaintData?.EMAIL || ''}`} />
                </div>
                <div className="mb-4">
                  <Label text={`${translate("Mobile No.")} : ${complaintData?.CUSTCNTNO || ''}`} />
                </div>
                <div className="mb-4">
                  <Label text={`${translate("SubType")} : ${complaintData?.COMPLSUBTYPE || ''}`} />
                </div>
                <div className="mb-4">
                  <Label text={`${translate("Description")} : ${complaintData?.COMPL_DESC || ''}`} />
                </div>
              </div>

              <div className="col-md-3 d-flex justify-content-center align-items-start mt-0">
                <PhotoPreview image={image} />
              </div>
            </div>
            <div >
    <Table
     headers={[ "Status Date","Status","Remark","Image(jpg,png)" ]}
      keyMapping={{
       "Status Date":"stsdate","Status":"status","Remark":"remark","Image(jpg,png)":"image"  }}
       data={statusLog}/>
</div>
          </Form>
        </Formik>

              </div>
        </div>
  
  )
}

export default RptSingleCompDetails
