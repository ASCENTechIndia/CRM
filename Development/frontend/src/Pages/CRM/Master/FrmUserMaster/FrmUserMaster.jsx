import React,{useState,useEffect} from 'react'
import Header from '../../../../HOC/Header/Header';
import HeaderLabel from '../../../../Components/HeaderLabel/HeaderLabel';
import Navbar from '../../../../HOC/Navbar/Navbar';
import InputField from '../../../../Components/InputField/InputField';
import SaveButton from '../../../../Components/Buttons_save/Savebutton';
import CalendarIcon from "../../../../Components/Calendar/CalendarIcon"
import "./FrmUserMaster.css";
import { useLanguage } from '../../../../Context/LanguageProvider';
import { Formik, Form, Field, ErrorMessage } from "formik";
import Label from '../../../../Components/Label/Label';
import Table from '../../../../Components/Table/Table';
import { ValidationSchemas } from '../../../../HOC/Validation/Validation';
import { useAuth } from "../../../../Context/AuthContext";
import axios from "axios";
import { inputHandlers } from "../../../../HOC/Validation/InputValidations";
import { useLocation } from "react-router-dom";


const FrmUserMaster = () => {
 const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

    const { translate } = useLanguage();
      const { user } = useAuth();
      const ulbid = user?.ulbId;
      const deptId = user?.deptId;
      const depts = user?.depts;
      const location = useLocation();
      const queryParams = new URLSearchParams(location.search);
      const mode = queryParams.get("mode"); // "2"
      const { userId } = location.state || {};
      const [initialValues, setInitialValues] = useState({
        userId: "",
        uName: "",
        mobileno: "",
        password: "",
        cpassword: "",
        department: "",
        designation: "",
        dob: "",
        tdate: ""
      });
      const [userWardId, setUserWardId] = useState(null);
    const [dob, setDob] = useState(null);
    const [tdate,settdate ] = useState(null);
    const [departments, setDepartments] = useState([]);
    const [slots, setSlots] = useState([]);
    const [designations, setDesignations] = useState([]);

const handleCheckboxChange = (rowIndex, key, value) => {
  setSlots((prevSlots) =>
    prevSlots.map((slot, index) =>
      index === rowIndex ? { ...slot, [key]: value } : slot
    )
  );
};
const handleSelectAllChange = (isChecked) => {
  setSlots((prevSlots) =>
    prevSlots.map((slot) => ({ ...slot, checked: isChecked }))
  );
};


      useEffect(() => {
        axios
          .get(`${API_BASE_URL}/getDeptList?ulbid=${ulbid}`)
          .then((res) => {
            const formatted = res.data.map((dept) => ({
              label: dept.DEPTNAME,
              value: dept.DEPTID,
            }));
            setDepartments(formatted);
          })
          .catch((err) => {
            console.error("Failed to fetch department list", err);
          });

          axios
    .get(`${API_BASE_URL}/getPrabhagList`)
    .then((res) => {
      const formatted = res.data.map((item) => ({
        ward: item.PRABHAGNAME,
        wardId: item.PRABHAGID,  // Ensure this is the correct unique identifier for the ward
        checked: false, // Initially unselected checkboxes
      }));

      // If mode is 2 and userWardId is available, auto select the checkbox for the user's ward
      if (mode === "2" && userWardId) {
        formatted.forEach((slot, index) => {
          if (slot.wardId === userWardId) {
            formatted[index].checked = true; // Select the checkbox for the matched ward
          }
        });
      }

      setSlots(formatted); // Set the state with the updated formatted data
    })
    .catch((err) => {
      console.error("Failed to load prabhag list", err);
    });
      }, [ulbid, mode, userWardId]);

      const handleDepartmentChange = async (deptId, setFieldValue) => {
        setFieldValue("department", deptId); // Update Formik field
    
        try {
          const res = await axios.get(`${API_BASE_URL}/getDesignations`, {
            params: {  ulbId: ulbid, deptId  },
          });
          const formatted = res.data.map((item) => ({
            label: item.DESIGANTION_NAME,
            value: item.DESIGANTION_ID,
          }));
          setDesignations(formatted);
        } catch (err) {
          console.error("Failed to fetch designations", err);
          setDesignations([]);
        }
      };
      
      useEffect(() => {
        if (mode === "2" && userId) {
          axios
            .get(`${API_BASE_URL}/getUserWardMapping?userId=${userId}`)
            .then((res) => {
              const wardId = res.data[0]?.NUM_CRMUSERWARD_WARDID;
              setUserWardId(wardId); // Store the user's ward ID
            })
            .catch((err) => {
              console.error("Failed to fetch ward mapping", err);
            });
    
          axios
            .get(`${API_BASE_URL}/getUserDetails_tran`, {
              params: { userId },
            })
            .then((res) => {
              const data = res.data;
    
              setInitialValues({
                userId: data.USERID || "",
                uName: data.USERNAME || "",
                mobileno: data.MOBNO || "",
                password: "",
                cpassword: "",
                department: data.DEPTID || "",
                designation: data.DESGID || "",
                dob: data.VALIDFROM ? formatDate(data.VALIDFROM) : "",
                tdate: data.VALIDUPTO ? formatDate(data.VALIDUPTO) : "",
              });
    
              if (data.VALIDFROM) setDob(new Date(data.VALIDFROM));
              if (data.VALIDUPTO) settdate(new Date(data.VALIDUPTO));
    
              // Fetch designations for pre-filled department
              if (data.DEPTID) {
                handleDepartmentChange(data.DEPTID, () => {});
              }
            })
            .catch((err) => {
              console.error("Failed to fetch user details", err);
            });
        }
      }, [mode, userId]);
      const formatDate = (date) => {
        const d = new Date(date);
        return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth()+1).toString().padStart(2, '0')}/${d.getFullYear()}`;
      };
  return (
    <div>
       <Header />
        <Navbar />
        <div className="form-container">
          <HeaderLabel
            className="headerlabel"
            text={translate("वापरकर्ता मास्टर")}
          />
          <hr /> 
          <Formik  
          enableReinitialize
          initialValues={initialValues} 
          validationSchema={ValidationSchemas(translate).usermaster}>
            {({ setFieldValue }) => ( <Form>
            <div className="row">
                <div className="col">
                <Label text={`* ${translate("User ID")} :`} />
              <Field
                    name="userId"
                    component={InputField}
                  />
                  <ErrorMessage
                    name="userId"
                    component="div"
                    className="text-danger"
                  /></div>
                   <div className="col">
                <Label text={`* ${translate("User's name")} :`} />
              <Field
                    name="uName"
                    component={InputField}
                    placeholder="Name"
                  />
                  <ErrorMessage
                    name="uName"
                    component="div"
                    className="text-danger"
                  /></div>
               <div className="col">
                <Label text={`* ${translate("Mobile No.")} :`} />
              <Field
                    name="mobileno"
                    component={InputField} restrictInput={inputHandlers.phone}
                  />
                  <ErrorMessage
                    name="mobileno"
                    component="div"
                    className="text-danger"
                  /></div>
              </div>
              <div className="row">
                <div className="col">
                <Label text={`* ${translate("Password")} :`} />
              <Field
                    name="password"
                    component={InputField}
                  />
                  <ErrorMessage
                    name="password"
                    component="div"
                    className="text-danger"
                  /></div>
                   <div className="col">
                <Label text={`* ${translate("Comfirm Password")} :`} />
              <Field
                    name="cpassword"
                    component={InputField}
                  />
                  <ErrorMessage
                    name="cpassword"
                    component="div"
                    className="text-danger"
                  /></div>
               <div className="col">
                <Label text={`* ${translate("Department")} :`} />
              <Field
                    name="department"
                    type="dropdown"
                    options={departments}
                    component={InputField}
                    onChange={(e) => handleDepartmentChange(e.target.value, setFieldValue)}
                  />
                  <ErrorMessage
                    name="department"
                    component="div"
                    className="text-danger"
                  /></div>
              </div>
              <div className="row">
                <div className="col">
                <Label text={`* ${translate("Designation")} :`} />
              <Field
                    name="designation"
                    type="dropdown"
                    component={InputField}
                    options={designations}
                  />
                  <ErrorMessage
                    name="designation"
                    component="div"
                    className="text-danger"
                  /></div>
                   <div className="col">
                <Label text={`* ${translate("Valid from")} :`} />
                <CalendarIcon
                        name="dob" 
                        setSelectedDate={(date) => {
                            setDob(date); // keep local state if needed
                            setFieldValue("dob", formatDate(date)); // update Formik with formatted date
                          }}
                        selectedDate={dob}
                        placeholder="DD/MM/YYYY"
                      />
                  <ErrorMessage
                    name="dob"
                    component="div"
                    className="text-danger"
                  /></div>
               <div className="col">
                <Label text={`* ${translate("Valid To")} :`} />
                <CalendarIcon
                        name="tdate" 
                        selectedDate={tdate}
                        setSelectedDate={(date) => {
                            settdate(date); // keep local state if needed
                            setFieldValue("tdate", formatDate(date)); // update Formik with formatted date
                          }}                        
                          placeholder="DD/MM/YYYY"
                      /> 
                  <ErrorMessage
                    name="tdate"
                    component="div"
                    className="text-danger"
                  /></div>
              </div>
              <Table
        headers={["selects", "Ward"]}
        keyMapping={{
          selects: "checked",
          Ward: "ward",
        }}
        data={slots}
        onCheckboxChange={handleCheckboxChange}
         onSelectAllChange={handleSelectAllChange}
      /><div className="button-group">
                <SaveButton type="submit"  text={translate("Submit")} />
          </div> 
                </Form>)}</Formik>
          </div>
    </div>
  )
}

export default FrmUserMaster
