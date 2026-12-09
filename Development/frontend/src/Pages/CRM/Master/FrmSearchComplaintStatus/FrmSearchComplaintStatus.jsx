import React,{useState,useEffect} from 'react'
import Header from '../../../../HOC/Header/Header';
import HeaderLabel from '../../../../Components/HeaderLabel/HeaderLabel';
import Navbar from '../../../../HOC/Navbar/Navbar';
import InputField from '../../../../Components/InputField/InputField';
import SaveButton from '../../../../Components/Buttons_save/Savebutton';
import { useLanguage } from '../../../../Context/LanguageProvider';
import { Formik, Form, Field, ErrorMessage } from "formik";
import Label from '../../../../Components/Label/Label';
import { ValidationSchemas } from '../../../../HOC/Validation/Validation';
import FileUpload from '../../../../Components/FileUpload/FileUpload';
import Table from '../../../../Components/Table/Table';
import { useAuth } from '../../../../Context/AuthContext';
import axios from 'axios';
import { Link } from "react-router-dom";
import { useLocation,useNavigate } from "react-router-dom";
import { inputHandlers } from "../../../../HOC/Validation/InputValidations";



const FrmSearchComplaintStatus = () => {
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      const { translate } = useLanguage();
const { state } = useLocation();
const ulbId = state?.ulbId;
    const navigate = useNavigate();
const [tableData, setTableData] = useState([]);
const [showTable, setShowTable] = useState(false);
  return (
   <div>
        
               <div className="form-container">
                 <HeaderLabel
                   className="headerlabel"
                   text={translate("Complaint Status")}
                 />
                 <hr /> 
                <Formik
  initialValues={{
    compno: "",
    mobno: "",
  }}
  validationSchema={ValidationSchemas(translate).searchComplaintStatus}
  onSubmit={async (values) => {
    try {
      const { compno, mobno } = values;
      const response = await axios.get(
        `${API_BASE_URL}/getComplaintList1`,
        {
          params: {
            complaintNo: compno,
            mobileNo: mobno,
            ulbId: ulbId,
          },
        }
      );
      console.log("res",response);
      if (response.data.success) {
        const formattedData = response.data.data.map((item) => ({
          compno: (
   <Link to={`/FrmSearchComplaintDetails?compno=${item.CMPLNO}`} style={{ color: "#0d6efd", textDecoration: "underline" }} state={{ ulbId: ulbId }}>
      {item.CMPLNO}
    </Link>
  ),
          compdate: new Date(item.CMPLREGDATE).toLocaleDateString("en-IN"),
          comptype: item.COMPLAINTTYPE,
          compsubtype: item.COMPLAINTSUBTYPE,
          complaint: item.COMPLAINT,
          status: item.STATUS,
          contactno: item.CUSTCNTNO,
        }));
        setTableData(formattedData);
         setShowTable(true);
      } else {
        setTableData([]);
        setShowTable(false);
      }
    } catch (error) {
      console.error("Error fetching complaint list:", error);
      setTableData([]);
    }
  }}
><Form className='main-form'>  <div className="row">
                <div className="col">
                    <Label text={<> {translate("Complaint No.")} : <span className="required">*</span></>}/>
                  <Field
                        name="compno"
                        component={InputField}
                      />
                      <ErrorMessage
                        name="compno"
                        component="div"
                        className="text-danger"
                      /></div>   <div className="col-auto align-items-center">
    <strong>{translate("OR")}</strong>
  </div>
                       <div className="col">
                    <Label text={<> {translate("Mobile No.")} :</>}/>
                  <Field name="mobno"
                        component={InputField} restrictInput={inputHandlers.phone}
                      />
                      <ErrorMessage
                        name="mobno"
                        component="div"
                        className="text-danger"
                      /></div>
                 
                  </div> <div className="button-group">
                    <SaveButton type="submit" text={translate("Search")} />
                    <SaveButton type="button" text={translate("Back")} onClick={() => navigate(-1)}/>

              </div>
             {showTable && ( 
              <Table
                headers={[
                  "Complaint Number", 
                  "Complaint Date", 
                  "Complaint Type", 
                  "Complaint SubType", 
                  "Complaint", 
                  "Status", 
                  "Contact No.", 
                  
                ]} data={tableData}
                keyMapping={{
                  "Complaint Number": "compno",
                  "Complaint Date": "compdate",
                  "Complaint Type": "comptype",
                  "Complaint SubType": "compsubtype",
                  "Complaint": "complaint",
                  "Status": "status",
                  "Contact No.": "contactno",
                }}
                columnStyles={{
    Complaint: {
      maxWidth: "25px",
      whiteSpace: "normal",
      wordWrap: "break-word",
      overflowWrap: "break-word",
      verticalAlign: "top",
    },
  }}
              />)}
                    </Form></Formik></div>
    </div>
  )
}

export default FrmSearchComplaintStatus;
