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
import { Link } from "react-router-dom";

const FrmCompEntryList = () => { 
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const { translate } = useLanguage();
   const [fromdate, setFromDate] = useState(null);
    const [todate, setToDate] = useState(null);
          const { user } = useAuth();
        const ulbId = user?.ulbId;
        const [complaintType, setComplaintType] = useState([]);
        const [complaintSubType, setComplaintSubType] = useState([]);
        const [selectedComplaintType, setSelectedComplaintType] = useState('');
        const [complaintStatusData, setComplaintStatusData] = useState([]);
        const [imageData, setImageData] = useState(null);
        const [complaintStatuses, setComplaintStatuses] = useState([]);

        useEffect(() => {
          if (!ulbId) return;
          const fetchComplaintTypes = async () => {
            try {
              const response = await axios.get(`${API_BASE_URL}/getComplaintTypes_trans?ulbId=${ulbId}`);
              const mappedComplaintType = response.data.map(item => ({
                label: item.VAR_COMPLNTTYP_TYPE,
                value: item.NUM_COMPLNTTYP_ID
              }));
              setComplaintType(mappedComplaintType);
            } catch (error) {
              console.error("Error fetching complaint types:", error);
            }
          };
        
          fetchComplaintTypes();

        }, [ulbId]);
        useEffect(() => {
          axios.get(`${API_BASE_URL}/getComplaintStatusList`)
            .then(res => setComplaintStatuses(res.data))
            .catch(err => console.error("Failed to fetch complaint statuses:", err));
        }, []);
        
        useEffect(() => {
          if (!selectedComplaintType) return; 
          setComplaintSubType([]);
          
          const fetchComplaintSubTypes = async (complaintTypeId) => {
            try {
              const response = await axios.get(`${API_BASE_URL}/getComplaintSubTypes_tr?complaintTypeId=${complaintTypeId}`);
              const mappedComplaintSubType = response.data.map(item => ({
                label: item.VAR_COMPLSUBTYPE_SUBTUPE,
                value: item.NUM_COMPLSUBTYPE_ID
              }));
              setComplaintSubType(mappedComplaintSubType);
            } catch (error) {
              console.error("Error fetching complaint subtypes:", error);
            }
          };
        
          fetchComplaintSubTypes(selectedComplaintType);
        }, [selectedComplaintType]);

        const handleComplaintTypeChange = (e) => {
          const { value } = e.target;
          console.log("Selected Complaint Type ID:", value);  
          setSelectedComplaintType(value); 
        }; 
        const formatDateForOracle = (date) => {
          if (!date) return "";
          const d = new Date(date);
          const day = String(d.getDate()).padStart(2, "0");
          const month = String(d.getMonth() + 1).padStart(2, "0");
          const year = d.getFullYear();
          return `${day}-${month}-${year}`;  // Oracle expects hyphens, not slashes
        };

      const fetchComplaintReport = async (values) => {
  try {
    const complaintTypeLabel = complaintType.find(opt => opt.value == values.ctype)?.label || "";
    const complaintSubTypeLabel = complaintSubType.find(opt => opt.value == values.stype)?.label || "";
    const complaintStatusCode = complaintStatuses.find(
      status => status.VAR_COMPLTSTS_NAME === values.status
    )?.VAR_COMPLTSTS_STATUSCODE;

    const params = {
      fromDate: formatDateForOracle(values.fromdate),
      toDate: formatDateForOracle(values.todate),
      complaintType: complaintTypeLabel,
      complaintSubType: "others", // complaintSubTypeLabel if needed
      complaintStatus: complaintStatusCode,
      complaintNumber: values.cno?.trim() || "",
      ulbId: Number(ulbId),
      dptConfig: 693
    };

    const response = await axios.get(`${API_BASE_URL}/getComplaintReport_t`, { params });

    const complaints = response.data;

    if (!Array.isArray(complaints) || complaints.length === 0) {
      alert("No complaint data found.");
      setComplaintStatusData([]); // clear previous data if needed
      return;
    }

    const mappedData = await Promise.all(
      complaints.map(async (item, index) => {
        let imageUrl = "";
        let pdfUrl = "";
        const CMPNOo = item.CMPNO; // or test with static if debugging

        // Fetch Image
        try {
          const imageResponse = await axios.get(
            `${API_BASE_URL}/getComplaintImage_tra?cmpno=${CMPNOo}&OrgId=${ulbId}`
          );
          if (imageResponse.data.imageUrl) {
            imageUrl = imageResponse.data.imageUrl;
          }
        } catch (imgErr) {
          console.warn(`Image fetch failed for CMPNO ${CMPNOo}:`, imgErr.message);
        }

        // Fetch PDF
        try {
          const pdfResponse = await axios.get(
            `${API_BASE_URL}/getComplaintPdf_t?cmpno=${CMPNOo}&OrgId=${ulbId}`
          );
          if (pdfResponse.data.pdfUrl) {
            pdfUrl = pdfResponse.data.pdfUrl;
          }
        } catch (pdfErr) {
          console.warn(`PDF fetch failed for CMPNO ${CMPNOo}:`, pdfErr.message);
        }

        return {
          ...item,
          "sr.no": index + 1,
          "CMPNO": (
            <Link
              to="/FrmCompListWise"
              state={{ complaintData: item }}
            >
              {item.CMPNO}
            </Link>
          ),
          "Image": imageUrl ? (
            <a
              href={imageUrl}
              download={`ComplaintImage_${item.CMPNO}.jpg`}
              target="_blank"
              rel="noopener noreferrer"
            >
              View Image
            </a>
          ) : "No Image",
          "PDF": pdfUrl ? (
            <a
              href={pdfUrl}
              download={`Complaint_${item.CMPNO}.pdf`}
              target="_blank"
              rel="noopener noreferrer"
            >
              View PDF
            </a>
          ) : "No PDF"
        };
      })
    );

    setComplaintStatusData(mappedData);

  } catch (error) {
    console.error("Error fetching complaint report:", error);
    alert("Something went wrong while fetching complaint data.");
  }
};


    return (
        <div className="main">
        <Header />
        <Navbar />
        <div className="form-container">
          <HeaderLabel text={translate("Complaint Status ")} className="header-label" />
          <hr />
          <Formik 
          initialValues={{ctype:"",fromdate:"",todate:"", stype:""}}
          validationSchema={ValidationSchemas(translate).compentryrpt}
          onSubmit={(values) => {
            fetchComplaintReport(values); 
          }}>
            {({ setFieldValue }) => (
              <Form className="main-form ">
                <div className="row justify-content-center mb-3 gy-3" style={{gap:"25px"}}>
                <div className="col-12 col-md-4">
                  <Label className="mb-3" text={<> {translate("From Date")} :  </>}/>
                  <CalendarIcon 
                  autoSelectFirstOfMonth={true}
                    name="fromdate"
                    setSelectedDate={(date) => {
                      setFromDate(date);
                      setFieldValue("fromdate", date);
                    }}
                    selectedDate={fromdate}
                    placeholder="DD/MM/YYYY"
                  />
                    <ErrorMessage name="fromdate" component="div" className="text-danger mt-4" />
                </div>
                <div className="col-12 col-md-4">
                <Label className="mb-3" text={<>{translate("To Date")} : </> }/>
                  <CalendarIcon
                  autoSelectToday={true}
                    name="todate"
                    setSelectedDate={(date) => {
                      setToDate(date);
                      setFieldValue("todate", date);
                    }}
                    selectedDate={todate}
                    placeholder="DD/MM/YYYY"
                  />
                    <ErrorMessage name="todate" component="div" className="text-danger mt-4" />
                  </div>
                </div>
                <div className="row justify-content-center mb-3 gy-3" style={{gap:"25px"}}>
                <div className="col-12 col-md-4">
                <Label className="mb-3" text={<>{translate("Complaint Type")} :  </>} />            
                  <Field name="ctype" type="dropdown" component={InputField} options={complaintType}
                      onChange={handleComplaintTypeChange}
                      />
                    <ErrorMessage name="ctype" component="div" className="text-danger" />
                </div>
                <div className="col-12 col-md-4">
                <Label className="mb-3" text={<>{translate("Complaint SubType")} :  </>} />            
                  <Field name="stype" type="dropdown" component={InputField}  options={complaintSubType}  />
                    <ErrorMessage name="stype" component="div" className="text-danger" />
                </div>
                </div>
                <div className="row justify-content-center mb-3 gy-3" style={{gap:"25px"}}>
                <div className="col-12 col-md-4">
                <Label className="mb-3" text={<>{translate("Complaint No.")} :  </>} />            
                  <Field name="cno"  component={InputField}  options={complaintSubType}/>
                    {/* <ErrorMessage name="cno" component="div" className="text-danger" /> */}
                </div>
                  </div>
                  
                <div className="button-group">
              <SaveButton type="submit" text={translate("Save")}/>
            </div>
              </Form>
            )}
          </Formik>
      
          {complaintStatusData.length > 0 && (
  <Table
    headers={[
      "Serial No.",
      "Complaint No.",
      "Complaint Date",
      "Complaint Time",
      "Name",
      "Mobile No.",
      "Address",
      "Description",
      "Type",
      "SubType",
      "Image",
      "PDF"
    ]}
    data={complaintStatusData}
    keyMapping={{
      "Serial No.": "sr.no",
      "Complaint No.": "CMPNO",
      "Complaint Date": "REGDT",
      "Complaint Time": "COMPLTIME",
      "Name": "CUSTNM",
      "Mobile No.": "CUSTNO",
      "Address": "ADDRESS",
      "Description": "CMPDESC",
      "Type": "CMPTYPE",
      "SubType": "CMPSUBTYPE",
      "Image": "Image",
      "PDF": "PDF"
    }}
  />
)}

        </div>
      </div>
      
  );
};
export default FrmCompEntryList;