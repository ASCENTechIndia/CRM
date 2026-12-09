import React, { useState, useEffect } from "react";
import Label from "../../../../Components/Label/Label";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import { useLanguage } from "../../../../Context/LanguageProvider";
import InputField from "../../../../Components/InputField/InputField";
import { Formik, Form, Field, ErrorMessage } from "formik";
import Table from "../../../../Components/Table/Table"
import { ValidationSchemas } from "../../../../HOC/Validation/Validation";
import { useAuth } from "../../../../Context/AuthContext";
import { useNavigate } from "react-router-dom";
import apiService from "../../../../../apiService";


const FrmComplaintTypeConfigList = () => {

     const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const { translate } = useLanguage();
  const navigate = useNavigate();

  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);

  const { user } = useAuth();
  const ulbId = user?.ulbId;

  // ✅ Fetch Data
  useEffect(() => {
    if(!ulbId) return;
    fetchData();
  }, [ulbId]);

 const fetchData = async () => {
  try {
    setLoading(true);

    const res = await apiService.post("getComplaintTypeConfig", {
      orgId: ulbId,
    });

    console.log("API RESPONSE:", res.data);

    if (res?.data?.success && res.data.data.length > 0) {
      const formatted = res.data.data.map((item) => ({
        selectid: item.NUM_COMPLNTCFG_ID,
        deptName: item.DEPTNAME,
        compType: item.VAR_COMPLNTTYP_TYPE,
        level: item.VAR_LEVEL_LEVEL,
        days: item.VAR_COMPLNTCFG_DAYS
      }));

    //   console.log("FORMATTED:", formatted);

      setTableData(formatted);
    } else {
      setTableData([]);
    }
  } catch (err) {
    console.error(err);
    setTableData([]);
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="main">
      <Header />
      <Navbar />

      <div className="form-container">
        <HeaderLabel
          text={translate("Levelwise Days Configuration List")}
          className="header-label"
        />
        <hr />

        {/* ➕ Add Button */}
        <div className="mb-3">
          <SaveButton
            text={translate("Add New")}
            to="/Masters/FrmComplaintTypeConfig?mode=1"
          />
        </div>

        {/* 📊 Table Section */}
        <div >
          {loading ? (
            <p className="text-center">Loading...</p>
          ) : tableData.length > 0 ? (
            <Table
              headers={[
                "Department",
                "Complaint Type",
                "Level",
                "Days",
                "Select"
              ]}
              keyMapping={{
                "Department": "deptName",
                "Complaint Type": "compType",
                Level: "level",
                "Days":"days",
                 Select: "selectid"
              }}
              data={tableData}
              showCheckboxInHeader={false}
              customCellRenderer={{
  selectid: (value, row) => (
    <span
      className="text-primary"
      style={{ cursor: "pointer", textDecoration: "underline" }}
      onClick={() =>
        navigate(
          `/Masters/FrmComplaintTypeConfig?mode=2&id=${value}`
        )
      }
    >
      Select
    </span>
  ),
}}
            />
          ) : (
            <p className="text-center">No records found</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default FrmComplaintTypeConfigList
