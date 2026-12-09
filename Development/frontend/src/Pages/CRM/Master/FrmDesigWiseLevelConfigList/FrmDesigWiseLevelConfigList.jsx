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

const FrmDesigWiseLevelConfigList = () => {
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

    const res = await apiService.post("getDesigWiseLevel", {
      orgId: ulbId,
    });

    // console.log("API RESPONSE:", res.data);

    if (res?.data?.success && res.data.data.length > 0) {
      const formatted = res.data.data.map((item) => ({
        selectid: item.NUM_DESIGLEVLCFG_ID,
        deptName: item.VAR_DEPT_NAME,
        designationName: item.VAR_DESG_NAME,
        level: item.VAR_LEVEL_LEVEL,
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
          text={translate("Designation Wise Level Configuration List")}
          className="header-label"
        />
        <hr />

        {/* ➕ Add Button */}
        <div className="mb-3">
          <SaveButton
            text={translate("Add New")}
            to="/Masters/FrmDesigWiseLevelConfigMst?mode=1"
          />
        </div>

        {/* 📊 Table Section */}
        <div className="table-container">
          {loading ? (
            <p className="text-center">Loading...</p>
          ) : tableData.length > 0 ? (
            <Table
              headers={[
                "Select",
                "Department Name",
                "Designation Name",
                "Level",
              ]}
              keyMapping={{
                Select: "selectid",
                "Department Name": "deptName",
                "Designation Name": "designationName",
                Level: "level",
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
          `/Masters/FrmDesigWiseLevelConfigMst?mode=2&id=${value}`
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
  );
};


export default FrmDesigWiseLevelConfigList
