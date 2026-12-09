import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Label from "../../../../Components/Label/Label";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import { useLanguage } from "../../../../Context/LanguageProvider";
import Table from "../../../../Components/Table/Table";
import { useAuth } from "../../../../Context/AuthContext";
import axios from "axios";
import apiService from "../../../../../apiService";
import moment from "moment";
import * as XLSX from 'xlsx';
import { useLoader } from "../../../../Context/LoaderContext";

const FrmDashCompAgingDetails = () => {
    const { user } = useAuth();
    const ulbid = user?.ulbId;
    const navigate = useNavigate();
    const location = useLocation();
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const { translate } = useLanguage();
    const { setLoading } = useLoader();
    const { departmentName, deptId, status, fromDate, toDate } = location.state || "";
    const [tableData, setTableData] = useState([]);
    const [showTable, setShowTable] = useState(false);

    const headers = [
        "Sr. No.",
        "तक्रार क्र.",
        "नांव",
        "मोबाईल क्र.",
        "तक्रार दिनांक",
        "वर्णन",
        "तक्रारीचा प्रकार",
        "विभाग",
        "स्थिती",
        "Days"
    ]

    const keyMapping = {
        "Sr. No.": "srno",
        "तक्रार क्र.": "complaintno",
        "नांव": "customername",
        "मोबाईल क्र.": "custmobileno",
        "तक्रार दिनांक": "complaintdate",
        "वर्णन": "compldesc",
        "तक्रारीचा प्रकार": "complainttype",
        "विभाग": "department",
        "स्थिती": "complaintStatus",
        "Days": "day"
    }

    const exportToExcel = () => {
        if (!tableData.length) {
            alert("No data to export");
            return;
        }

        const exportData = tableData.map((row) => ({
            "Sr. No.": row.srno,
            "तक्रार क्र.": row.complaintno,
            "नांव": row.customername,
            "मोबाईल क्र.": row.custmobileno,
            "तक्रार दिनांक": row.complaintdate,
            "वर्णन": row.compldesc,
            "तक्रारीचा प्रकार": row.complainttype,
            "विभाग": row.department,
            "स्थिती": row.complaintStatus,
            "Days": row.day
        }));

        const worksheet = XLSX.utils.json_to_sheet(exportData);

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Aging Details");

        XLSX.writeFile(workbook, "Aging_Details_Report.xlsx");
    };

    const fetchDetails = async () => {
        try {
            setLoading(true);
            const formattedFromDate = moment(fromDate).format("DD-MM-YYYY");
            const formattedToDate = moment(toDate).format("DD-MM-YYYY");

            const payload = {
                "orgId": Number(ulbid),
                "deptId": Number(deptId),
                "fromDate": formattedFromDate,
                "toDate": formattedToDate,
                "status": status
            }

            const response = await axios.post(`${API_BASE_URL}/getDepartmentDetails`, payload);
            if (response.data.success && Array.isArray(response.data.data) && response.data.data.length > 0) {
                const formattedTableData = response.data.data.map((item, index) => ({
                    srno: index + 1,
                    complaintno: item.CMPLNO,
                    customername: item.CUSTNAME,
                    custmobileno: item.CUSTCNTNO,
                    complaintdate: `${moment(item.CMPLREGDATE).local().format("DD-MM-YYYY hh:mm")}`,
                    compldesc: item.COMPLAINT,
                    complainttype: item.CMPTYPE,
                    department: item.DEPTNAME,
                    complaintStatus: item.CMPSTATUS,
                    day: item.DATEDIFF
                }));
                setTableData(formattedTableData);
                setShowTable(true);
            } else if (response.data.data.length === 0) {
                alert("No Data Found");
                navigate("/Reports/RptCompAgingReportNew");
            }
        } catch (error) {
            console.error(error);
            alert("Error in fetching details")
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (departmentName && deptId && status && fromDate && toDate) {
            fetchDetails();
        }
    }, [departmentName, deptId, status, fromDate, toDate]);
    return (
        <div className="main">
            <Header />
            <Navbar />
            <div className="form-container">
                <HeaderLabel
                    text={translate(`Department: ${departmentName}`)}
                    className="header-label"
                />
                <hr />
                <div className="d-flex gap-2 mt-3">
                    <SaveButton
                        text={"Back"}
                        type="button"
                        onClick={() => {
                            navigate("/Reports/RptCompAgingReportNew");
                        }}
                    />
                    <SaveButton
                        type="button"
                        text={"Export to Excel"}
                        onClick={exportToExcel}
                    />
                </div>
                <div className="mt-3" style={{ overflowX: "auto" }}>
                    {showTable &&
                        <Table
                            headers={headers}
                            data={tableData}
                            keyMapping={keyMapping}
                        />
                    }
                </div>
            </div>
        </div>
    )
}

export default FrmDashCompAgingDetails;