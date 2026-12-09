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
import Table from '../../../../Components/Table/Table';
import { useAuth } from '../../../../Context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useLoader } from "../../../../Context/LoaderContext";


const FrmCompSubTypeMasterList = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const navigate=useNavigate();
const { setLoading } = useLoader();
      const { translate } = useLanguage();
      const { user } = useAuth(); 
      const ulbId = user?.ulbId;
      const [departments, setDepartments] = useState([]);
      const [complaintTypes, setComplaintTypes] = useState([]);
      const [complaintSubtypes, setComplaintSubtypes] = useState([]);
      const [ctypeSelected, setCtypeSelected] = useState(false);


   useEffect(() => {
        fetch(`${API_BASE_URL}/getDepartments?ulbId=${ulbId}`)
          .then((res) => res.json())
          .then((data) => {
            const mappedDepartments = data.map((item) => ({
              label: item.DEPTNAME,
              value: item.DEPTID,
            }));
            setDepartments(mappedDepartments);
          })
          .catch((err) => {
            console.error('Error fetching departments:', err);
          });
      }, [ulbId]);
      const fetchComplaintTypes = (deptId) => {
        if (deptId) {
          fetch(`${API_BASE_URL}/getComplaintTypesmasterlist?ulbId=${ulbId}&deptId=${deptId}`)
            .then((res) => res.json())
            .then((data) => {
              const mappedComplaintTypes = data.map((item) => ({
                label: item.VAR_COMPLNTTYP_TYPE,
                value: item.NUM_COMPLNTTYP_ID,
              }));
              setComplaintTypes(mappedComplaintTypes);
            })
            .catch((err) => {
              console.error('Error fetching complaint types:', err);
            });
        }
      };

      const fetchComplaintSubtypes = (ctypeId) => {
        
        if (ctypeId) {
          fetch(`${API_BASE_URL}/getComplaintSubtypes?ulbId=${ulbId}&complaintTypeId=${ctypeId}`)
            .then((res) => res.json())
            .then((data) => {
              const mappedSubtypes = data.map(item => ({
                id: item.NUM_COMPLSUBTYPE_ID,
                complaintsubtype: item.VAR_COMPLSUBTYPE_SUBTUPE
              }));
              setComplaintSubtypes(mappedSubtypes);
            })
            .catch(err => {
              console.error("Error fetching complaint subtypes:", err);
            });
        }
      };
      
    
  return (
    <div >
    <Header />
    <Navbar />
    <div className="form-container">
      <HeaderLabel
        className="headerlabel"
        text={translate("तक्रारीचा प्रकार")}
      />
      <hr /> 
      <div className="main-form">
              <SaveButton text={translate("Add New")} to="/Masters/FrmCompSubTypeMaster?mode=1" />
            </div>        <hr />
            <Formik initialValues={{department:"",ctype:""}}           
            validationSchema={ValidationSchemas(translate).comtypemst}>
               {({ setFieldValue }) => (
            <Form className="main-form">
                <div className='row g-3'>
                <div className='col-12 col-md-6'>
              <Label
                className="label1"
                text={
                  <>
                    <span>{translate("Department")} :</span>
                    <span className="required"> *</span>
                  </>
                }
              />
                <Field
                  name="department"
                  component={InputField}
                  type="dropdown"
                  options={departments}
                  onChange={async (e) => {
                    const { value } = e.target;
                    setFieldValue('department', value);
                    fetchComplaintTypes(value); // Fetch complaint types based on selected department
                  }}
                />
                <ErrorMessage
                  name="department"
                  component="div"
                  className="text-danger"
                /></div>
                 <div className='col-12 col-md-6'>
              <Label
                className="label1"
                text={
                  <>
                    <span>{translate("Complaint Type")} :</span>
                    <span className="required"> *</span>
                  </>
                }
              />
                <Field
                  name="ctype"
                  component={InputField}
                  type="dropdown"
                  options={complaintTypes}
                  onChange={async (e) => {
                    const { value } = e.target;
                    setFieldValue('ctype', value);
                    setCtypeSelected(true);
                    fetchComplaintSubtypes(value); // Fetch subtypes here
                  }}
                />
                <ErrorMessage
                  name="ctype"
                  component="div"
                  className="text-danger"
                /></div>
              </div>
              {complaintSubtypes.length > 0 ? ( <Table 
                      headers={["ID","Complain SubType Name"]}
                      keyMapping={{"ID":"id","Complain SubType Name":"complaintsubtype"}}
                      data={complaintSubtypes}
                      customCellRenderer={{
                        id: (value, row) => (
                          <span
                            style={{ color: "blue", cursor: "pointer", textDecoration: "underline" }}
                            onClick={() => navigate(`/Masters/FrmCompSubTypeMaster?mode=2`, {
                              state: { id:  row.id  }
                            })}
                          >
                            {value}
                          </span>
                        )
                      }}
                    />) : ( ctypeSelected && (
                      <div className="text-center text-muted mt-3">
                        {translate("No records found.")}
                      </div>
                    ))}
            </Form>)}</Formik></div>
    </div>
  )
}

export default FrmCompSubTypeMasterList
