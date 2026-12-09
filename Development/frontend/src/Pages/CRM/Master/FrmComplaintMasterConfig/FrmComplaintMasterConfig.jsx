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
import { useNavigate } from "react-router-dom";
import Table from '../../../../Components/Table/Table';
import { useAuth } from '../../../../Context/AuthContext';
import GetIPAddress from '../../../../utils/ipHelper';
import config from '../../../../utils/config';


const FrmComplaintMasterConfig = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const { translate } = useLanguage();
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId=user?.userId;
  const [ulbs, setUlbs] = useState([]);
  const [complaintTypes, setComplaintTypes] = useState([]);

  useEffect(() => {
        const fetchUlbs = async () => {
          try {
            const response = await fetch(`${API_BASE_URL}/getCorporations`);
            const data = await response.json();
            const formatted = data.map((item) => ({
              label: item.CORPORATIONNAME,
              value: item.CORPORATIONID,
            }));
            setUlbs(formatted);
          } catch (error) {
            console.error("Failed to fetch ULBs", error);
          }
        };
    
        fetchUlbs();
      }, []); 

      const fetchComplaintTypes = async (ulbId) => {
        try {
          const [typesRes, configRes] = await Promise.all([
            fetch(`${API_BASE_URL}/getComplaintTypes_tran?ulbId=${ulbId}`),
            fetch(`${API_BASE_URL}/getComplaintTypeConfig?ulbId=${ulbId}`)
          ]);
      
          const typesData = await typesRes.json();
          const configData = await configRes.json();
      
          // Get all configured complaint type IDs
          const configuredIds = configData.map((item) => item.COMPLAINTCONFID);
          const formatted = typesData.map((item) => {
            const isChecked = configuredIds.includes(item.COMPLNTTYP_ID);
            return {
              complainttype: item.COMPLNTTYP_TYPE,
              id: item.COMPLNTTYP_ID,
              previousStatus: isChecked ? 'Y' : 'N',  // ← from API config
              currentStatus: isChecked ? 'Y' : 'N',  // ← initially same as previous
              checked: isChecked
            };
          });

          console.log("Formatted Complaint Types:", formatted);
          setComplaintTypes(formatted);
        } catch (error) {
          console.error("Error fetching complaint types or config:", error);
          setComplaintTypes([]);
        }
      };
      
      
      const handleCheckboxChange = (index, key, value) => {
        const updated = [...complaintTypes];
      
        if (key === "checked") {
          updated[index].checked = value;
          updated[index].currentStatus = value ? 'Y' : 'N';
          // Don't touch previousStatus!
        } else {
          updated[index][key] = value;
        }
      
        setComplaintTypes(updated);
        console.log("Updated complaint types:", updated);
      };
      
      const handleSelectAllChange = (isChecked) => {
        const updated = complaintTypes.map((item) => ({
          ...item,
          checked: isChecked,
          currentStatus: isChecked ? 'Y' : 'N',
        }));
        setComplaintTypes(updated);
      };

      const handleSubmit = async (values, { setSubmitting,resetForm }) => {
        try {
          const selectedUlbId = values.cname;
      
          const in_complntypetstr = complaintTypes
            .map((item) => `${item.id}#${item.previousStatus}#${item.currentStatus}`)
            .join('$');
            const hasAlreadySelected = complaintTypes.some(item => item.previousStatus === 'Y');
          const ip = await GetIPAddress();
          const payload = {
            In_UserId: userId ,
            In_OrgId: parseInt(selectedUlbId),
            in_complntypetstr,
            in_mode: hasAlreadySelected ? 2 : 1,
            in_ipaddress: ip, 
            in_source: config.source,
          };
          console.log("payload",payload);
          const response = await fetch(`${API_BASE_URL}/aomcm_complainttypeconfig_ins`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
      
          const data = await response.json();
      
          if (data.OUT_ERRORCODE === 9999) {
            alert(data.OUT_ERRORMSG);
            resetForm();
          } else {
            alert("Failed to save configuration: " + data.OUT_ERRORMSG);
          }
        } catch (error) {
          console.error("Error saving complaint config:", error);
          alert("Something went wrong while saving.");
        } finally {
          setSubmitting(false);
        }
      };
      
  return (
    <div>
           <Header />
            <Navbar />
            <div className="form-container">
              <HeaderLabel
                className="headerlabel"
                text={translate("Complaint Master Configuration")}
              />
              <hr /> 
              <Formik
              initialValues={{cname:""}}           
              validationSchema={ValidationSchemas(translate).commastconfig}
              onSubmit={handleSubmit}>
                  {({ setFieldValue,values }) => (<Form className='main-form'>
                    <div className='row'>
                     <Label  text={<> {translate("Corporation Name")} : <span className="required">*</span></>} />
            <Field name="cname" component={InputField} type="dropdown" options={ulbs} className="form-control"  onChange={(e) => {
            const selectedUlb = e.target.value;
            setFieldValue("cname", selectedUlb);
            fetchComplaintTypes(selectedUlb);
          }}/>
                <ErrorMessage name="cname" component="div" className="text-danger" />
                        
                    </div>
                    {values.cname && (  <div
              style={{
                width: "100%",
                maxHeight: "500px",
                overflowX: "auto",
                overflowY: "auto",
                marginTop:"50px"
              }}
            >   <Table
        headers={["checked", "Complaint Type"]}
        keyMapping={{ checked: "checked", "Complaint Type": "complainttype" }}
        data={complaintTypes}
        onCheckboxChange={handleCheckboxChange}
        onSelectAllChange={handleSelectAllChange}
      /></div> )}
         <div className="button-group">
                    <SaveButton type="submit" text={translate("Submit")} />
                    {/* <SaveButton type="button" text={translate("Close")}  /> */}
             </div>
                    </Form>)}</Formik></div>
    </div>
  )
}

export default FrmComplaintMasterConfig
