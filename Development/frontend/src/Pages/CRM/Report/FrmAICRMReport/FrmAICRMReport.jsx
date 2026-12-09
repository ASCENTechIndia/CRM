import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Label from "../../../../Components/Label/Label";
import Navbar from "../../../../HOC/Navbar/Navbar";
import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
import Header from "../../../../HOC/Header/Header";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import { useLanguage } from "../../../../Context/LanguageProvider";
import InputField from "../../../../Components/InputField/InputField";
import { Formik, Form, Field, ErrorMessage } from "formik";
import CalendarIcon from "../../../../Components/Calendar/CalendarIcon";
import { useAuth } from "../../../../Context/AuthContext";
import axios from "axios";
import apiService from "../../../../../apiService";
import StackedBarChart from "../../../../Components/Charts/StackedBarChart/StackedBarChart";
import Card from "./AICardComponent";
import "./aicrm.css"
import AICRMTable from "./AICRMTable";
import { render } from "@react-pdf/renderer";
import { useLoader } from "../../../../Context/LoaderContext";

const formatDate = (dateString) => {
    const date = new Date(dateString);

    const day = String(date.getDate()).padStart(2, "0");
    const month = date.toLocaleString("en-GB", { month: "short" });
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
};


const FrmAICRMReport = () => {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const { user } = useAuth();
    const ulbid = user?.ulbId;
    const deptId = user?.deptId;
    const depts = user?.depts;
    const { translate } = useLanguage();
    const [tableData, setTableData] = useState([]);
    const [chart1Data, setChart1Data] = useState([]);
    const [chart2Data, setChart2Data] = useState([]);
    const { setLoading } = useLoader();
    // const tableData = [
    //     {
    //         label: "ADMIN DEPARTMENT",
    //         pending: 4,
    //         resolved: 2,
    //     },
    //     {
    //         label: "Property Tax",
    //         pending: 16,
    //         resolved: 8,
    //     },
    //     {
    //         label: "Water Supply",
    //         pending: 10,
    //         resolved: 6,
    //     },
    // ];

    const [columns, setColumns] = useState([]);
    // const columns = [

    //     { key: "label", label: "Department" },
    //     { key: "pending", label: "Pending" },
    //     { key: "resolved", label: "Resolved" },
    // ];

    const buildPayload = (values, performance) => ({
        ulbid: Number(ulbid),
        categoryFilter: values.reportType,
        timeFilter: values.duration,
        fromDate: values?.fromDate ? formatDate(values.fromDate) : "",
        toDate: values?.toDate ? formatDate(values.toDate) : "",
        status: values.sortBy,
        performance
    });

    const mapTableData = (data) =>
        data.map((item, idx) => ({
            srno: idx + 1,
            pending: item.PENDING,
            received: item.RECEIVED,
            resolved: item.RESOLVED,
            name: item.TYPENAME,
            id: item.TYPEID,
            numericpercent: item.NUMRESPERC,
            resolvedpercent: item.RESOLVEDPERCENTAGE
        }));


    const mapChartData = (data) =>
        data.map((item) => ({
            label: item.TYPENAME,
            resolved: item.RESOLVED,
            pending: item.PENDING
        }));

    const getColumns = (values) => ([
        { key: "srno", label: "Sr. No." },
        {
            key: "name",
            label:
                values.reportType === "btndept"
                    ? "Department"
                    : values.reportType === "btnPrabhg"
                        ? "Prabhag"
                        : "Mobile Number",
            render: (value, row) => (
                <button className="link-button" onClick={() => handleTablePDF(values, row.id)}>
                    {value}
                </button>
            )
        },
        {
            key: "received",
            label: "Received",
            render: (value, row) => (
                <button className="link-button" onClick={() => handleTablePDF(values, row.id)}>
                    {value}
                </button>
            )
        },
        {
            key: "resolved",
            label: "Resolved",
            render: (value, row) => (
                <button className="link-button" onClick={() => handleTablePDF(values, row.id, "resolved")}>
                    {value}
                </button>
            )
        },
        {
            key: "pending",
            label: "Pending",
            render: (value, row) => (
                <button className="link-button" onClick={() => handleTablePDF(values, row.id, "pending")}>
                    {value}
                </button>
            )
        },
        {
            key: "resolvedpercent",
            label: "Percent (%) Resolved",
            cellStyle: (value) => {
                const v = parseFloat(value);
                return {
                    backgroundColor: v >= 90 ? "#28a745" : v >= 70 ? "#ffc107" : "#ff4d4f",
                    color: "#fff",
                    textAlign: "center",
                    fontWeight: "600"
                };
            }
        }
    ]);

    const fetchAnalysisData = async (values) => {
    try {
        setLoading(true);

        setColumns(getColumns(values));

        // 👉 SINGLE API CALL (Top / Bottom)
        if (values.performance !== "A") {
            const payload = buildPayload(values, values.performance);
            const res = await axios.post(`${API_BASE_URL}/getcompAnalysisMMC`, payload);

            if (res.data?.success && Array.isArray(res.data.data)) {
                setTableData(mapTableData(res.data.data));
                setChart1Data(mapChartData(res.data.data));
                setChart2Data([]); // clear second chart
            }

            return;
        }

        // 👉 ALL → parallel calls
        const requests = [
            axios.post(`${API_BASE_URL}/getcompAnalysisMMC`, buildPayload(values, "T")),
            axios.post(`${API_BASE_URL}/getcompAnalysisMMC`, buildPayload(values, "B")),
            axios.post(`${API_BASE_URL}/getcompAnalysisMMC`, buildPayload(values, "A"))
        ];

        const [topRes, bottomRes, allRes] = await Promise.allSettled(requests);

        const getData = (res) =>
            res.status === "fulfilled" && res.value.data?.success
                ? res.value.data.data
                : [];

        const topData = getData(topRes);
        const bottomData = getData(bottomRes);
        const allData = getData(allRes);

        // 👉 Table → ALL
        setTableData(mapTableData(allData));

        // 👉 Charts
        setChart1Data(mapChartData(topData));
        setChart2Data(mapChartData(bottomData));

    } catch (error) {
        console.error(error);
        alert(error)
    } finally {
        setLoading(false);
    }
};

    const handleTablePDF = async (values, id, comptype = "") => {
        try {
            setLoading(true);
            const payload = {
                "ulbid": Number(ulbid),
                "categoryFilter": values.reportType,
                "timeFilter": values.duration,
                "fromDate": values?.fromDate ? formatDate(values.fromDate) : "",
                "toDate": values?.toDate ? formatDate(values.toDate) : "",
                "prabhagId": Number(id),
                "cmptype": comptype === "pending" ? "WA, UP" : comptype === "resolved" ? "CL" : "",
                "strcrmtype": ""
            }

            const response = await axios.post(`${API_BASE_URL}/getCompReportMMC`, payload, {
                responseType: "arraybuffer"
            });

            const blob = new Blob([response.data], { type: "application/pdf" });

            const url = window.URL.createObjectURL(blob);

            window.open(url, "_blank");

        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (!ulbid) return;

        fetchAnalysisData({
            duration: "btnthrsixtydys",
            sortBy: "Rc",
            reportType: "btndept",
            performance: "A",
            fromDate: "",
            toDate: ""
        })
    }, [ulbid])
    return (
        <div className="main">
            <Header />
            <Navbar />
            <div className="form-container">
                <HeaderLabel text={translate("AI Analysis Report")} className="header-label" />
                <hr />
                <Formik
                    initialValues={{
                        duration: "btnthrsixtydys",
                        sortBy: "Rc",
                        reportType: "btndept",
                        performance: "A",
                        fromDate: "",
                        toDate: ""
                    }}
                >
                    {({ setFieldValue, values }) => {

                        const getTitle = () => {
                            const perf =
                                values.performance === "A"
                                    ? "All"
                                    : values.performance === "T"
                                        ? "Top 10"
                                        : "Bottom 10";

                            const type =
                                values.reportType === "btndept"
                                    ? "Department"
                                    : values.reportType === "btnPrabhg"
                                        ? "Prabhag"
                                        : "Mobile Number";

                            const duration =
                                values.duration === "btnthrsixtydys"
                                    ? "Last 360 days"
                                    : values.duration === "btnoneeightydys"
                                        ? "Last 180 days"
                                        : values.duration === "btnthirtydys"
                                            ? "Last 30 days"
                                            : values.duration === "btnlstseven"
                                                ? "Last 7 days"
                                                : values.duration === "btnlstcurrentday"
                                                    ? "Current day"
                                                    : "Custom date range";

                            return `${perf} ${type} Wise complaints in ${duration}`;
                        };
                        const handleFetch = (overrideValues = {}) => {
                            const payload = { ...values, ...overrideValues };
                            fetchAnalysisData(payload);
                        };
                        return (
                            <>
                                <Form className="main">
                                    <div className="row">
                                        <div className="col-12 d-flex flex-wrap gap-md-5 gap-1 align-items-center mb-3">
                                            <Label text={
                                                <>
                                                    {" "}
                                                    {translate("Duration")} :{" "}
                                                    {/* <span className="required">*</span> */}
                                                </>
                                            } className="" />
                                            <div className="d-flex flex-wrap gap-2 mt-2">
                                                {[
                                                    { label: "Current Day", value: "btnlstcurrentday" },
                                                    { label: "Last 7 Days", value: "btnlstseven" },
                                                    { label: "Last 30 Days", value: "btnthirtydys" },
                                                    { label: "Last 180 Days", value: "btnoneeightydys" },
                                                    { label: "Last 360 Days", value: "btnthrsixtydys" },
                                                    { label: "Date Filter", value: "btndatefilter" }
                                                ].map((item) => (
                                                    <SaveButton
                                                        key={item.value}
                                                        text={translate(item.label)}
                                                        active={values.duration === item.value}
                                                        onClick={() => {
                                                            setFieldValue("duration", item.value);

                                                            if (item.value !== "btndatefilter") {
                                                                setFieldValue("fromDate", "");
                                                                setFieldValue("toDate", "");

                                                                handleFetch({ duration: item.value, fromDate: "", toDate: "" });
                                                            }
                                                        }}
                                                    />
                                                ))}
                                                {/* <SaveButton type="button" text={translate("Current Day")} />
                                        <SaveButton type="button" text={translate("Last 7 Days")} />
                                        <SaveButton type="button" text={translate("Last 30 Days")} />
                                        <SaveButton type="button" text={translate("Last 180 Days")} />
                                        <SaveButton type="button" text={translate("Last 360 Days")} />
                                        <SaveButton type="button" text={translate("Date Filter")} /> */}
                                            </div>

                                        </div>
                                        <div className="col-12 col-md-6">
                                            <Label text={
                                                <>
                                                    {" "}
                                                    {translate("Sort By")} :{" "}
                                                    {/* <span className="required">*</span> */}
                                                </>
                                            } />
                                            <Field
                                                name="sortBy"
                                                type="dropdown"
                                                component={InputField}
                                                className="form-control"
                                                options={[
                                                    { label: "Received", value: "Rc" },
                                                    { label: "Resolved", value: "RS" },
                                                    { label: "Resolved % asc", value: "CPA" },
                                                    { label: "Resolved % desc", value: "CPD" }
                                                ]}
                                                onChange={(e) => {
                                                    const value = e.target.value;
                                                    setFieldValue("sortBy", value);

                                                    if (values.duration !== "btndatefilter") {
                                                        handleFetch({ sortBy: value });
                                                    }
                                                }}
                                            />
                                        </div>
                                        <div className="col-12 col-md-6 mb-3 mb-md-0">
                                            <Label text={
                                                <>
                                                    {" "}
                                                    {translate("Report Type")} :{" "}
                                                </>
                                            } />
                                            <div className="d-flex flex-wrap gap-2 gap-md-5 mt-2">
                                                {[
                                                    { label: "Department Wise", value: "btndept" },
                                                    { label: "Prabhag Wise", value: "btnPrabhg" },
                                                    { label: "Number Wise", value: "btnmobnum" },
                                                ].map((item) => (
                                                    <SaveButton
                                                        key={item.value}
                                                        text={translate(item.label)}
                                                        active={values.reportType === item.value}
                                                        onClick={() => {
                                                            setFieldValue("reportType", item.value);

                                                            if (values.duration !== "btndatefilter") {
                                                                handleFetch({ reportType: item.value });
                                                            }
                                                        }}
                                                    />
                                                ))}
                                            </div>

                                        </div>
                                        <div className={`col-12 col-md-6`}>
                                            <Label text={
                                                <>
                                                    {" "}
                                                    {translate("Performance")} :{" "}
                                                </>
                                            } />
                                            <Field
                                                name="performance"
                                                type="dropdown"
                                                component={InputField}
                                                className="form-control"
                                                options={[
                                                    { label: "Top 10", value: "T" },
                                                    { label: "Bottom 10", value: "B" },
                                                    { label: "All", value: "A" },

                                                ]}
                                                onChange={(e) => {
                                                    const value = e.target.value;
                                                    setFieldValue("performance", value);

                                                    if (values.duration !== "btndatefilter") {
                                                        handleFetch({ performance: value });
                                                    }
                                                }}
                                            />
                                        </div>
                                        {values.duration === "btndatefilter" && (
                                            <>
                                                <div className="col-12 col-md-5 mb-3 mb-md-0">
                                                    <Label text={
                                                        <>
                                                            {" "}
                                                            {translate("From Date")} :{" "}
                                                            {/* <span className="required">*</span> */}
                                                        </>
                                                    } />
                                                    <CalendarIcon
                                                        name="fromDate"
                                                        setSelectedDate={(date) => {
                                                            setFieldValue("fromDate", date);
                                                        }}
                                                        selectedDate={values.fromDate}
                                                        placeholder="DD/MM/YYYY"
                                                    />
                                                </div>
                                                <div className="col-12 col-md-5 mb-3 mb-md-0">
                                                    <Label text={
                                                        <>
                                                            {" "}
                                                            {translate("To Date")} :{" "}
                                                            {/* <span className="required">*</span> */}
                                                        </>
                                                    } />
                                                    <CalendarIcon
                                                        name="toDate"
                                                        selectedDate={values.toDate}
                                                        setSelectedDate={(date) => {
                                                            setFieldValue("toDate", date);
                                                        }}
                                                        placeholder="DD/MM/YYYY"
                                                    />
                                                </div>
                                            </>
                                        )}

                                    </div>

                                    {values.duration === "btndatefilter" && <div className="d-flex justify-content-center mb-3 mt-4">
                                        <SaveButton
                                            type="button"
                                            text={translate("Search")}
                                            onClick={() => {
                                                handleFetch(); // uses full values including dates
                                            }}
                                        />
                                    </div>}
                                </Form>
                                <hr className="mt-4" />
                             <div className="mt-3">
  <div style={{ display: "flex", gap: "20px", alignItems: "flex-start" }}>

    {/* 🔹 LEFT → TABLE */}
    <div style={{ flex: 1 }}>
      <Card title={getTitle()}>
        <AICRMTable columns={columns} data={tableData} />
      </Card>
    </div>

    {/* 🔹 RIGHT → CHARTS (VERTICAL) */}
    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "20px" }}>
      
      <Card title={getTitle()}>
        <div style={{ height: "350px", width: "100%" }}>
    <StackedBarChart data={chart1Data} />
  </div>
      </Card>

      {values.performance === "A" && (
        <Card>
             <div style={{ height: "350px", width: "100%" }}>
          <StackedBarChart data={chart2Data} />
          </div>
        </Card>
      )}

    </div>

  </div>
</div>
                            </>
                        )
                    }}
                </Formik>

            </div>
        </div>
    )
};

export default FrmAICRMReport;