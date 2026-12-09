import React, { useState, useEffect } from "react";
import Label from "../../../../Components/Label/Label";
import Navbar from "../../../../HOC/Navbar/Navbar";
import Header from "../../../../HOC/Header/Header";
import HeaderLabel from "../../../../Components/HeaderLabel/HeaderLabel";
import { useLanguage } from "../../../../Context/LanguageProvider";
import { Formik, Form, Field, ErrorMessage } from "formik";
import Table from "../../../../Components/Table/Table";
import { ValidationSchemas } from "../../../../HOC/Validation/Validation";
import { useAuth } from "../../../../Context/AuthContext";
import SaveButton from "../../../../Components/Buttons_save/Savebutton";
import CalendarIcon from "../../../../Components/Calendar/CalendarIcon";
import "./RptMonthlySummery.css";
import moment from "moment";
import axios from "axios";
import { pdf } from "@react-pdf/renderer";
import { saveAs } from "file-saver";
import MonthwiseSummaryReport from "./MonthwiseSummaryReport";
import AnnualReportPDF from "../../../../Components/PDFButton/YearwiseSummary";
import apiService from "../../../../../apiService";
import GetIPAddress from "../../../../utils/ipHelper";
import config from "../../../../utils/config";
import { useLoader } from "../../../../Context/LoaderContext";

const RptMonthlySummery = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const { translate } = useLanguage();
  const [fromdate, setDob] = useState(null);
  const [todate, setDob2] = useState(null);
  const { user } = useAuth();
  const ulbId = user?.ulbId;
  const depts = user?.depts;
  const {setLoading} = useLoader();
  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    setLoading(true);
    try {
      const fromDate = moment(values.fromdate)
        .format("DD-MMM-YYYY")
        .toUpperCase();
      const toDate = moment(values.todate).format("DD-MMM-YYYY").toUpperCase();
      const ip = await GetIPAddress();
      const payload = {
        in_ulbid: Number(ulbId),
        in_fromDate: fromDate,
        in_todate: toDate,
        in_ipaddress: ip,
        in_source: config.source,
      };
      console.log("payload", payload);
      const response = await apiService.post(`aomcm_monthly_ins`, payload);
      console.log("API Response:", response.data);

      if (response.data.errorCode === 9999) {
        // alert("PDF is downloading..");
        // Fetch corporation name and logo
        const corpResponse = await axios.get(
          `${API_BASE_URL}/getCorporationDetails`,
          {
            params: { ulbid: ulbId },
          }
        );

        const { corporationName, corporationLogo } = corpResponse.data;

        if (values.radiobtn3 === "M") {
          const year = moment(values.fromdate).year();
          const month = moment(values.fromdate).month() + 1; // moment month is 0-based
            const fromDay = moment(values.fromdate).date();
          const toDay = moment(values.todate).date();
          const summaryRes = await axios.get(
            `${API_BASE_URL}/fetchMonthlyComplaintSummary`,
            {
              params: {
                ulbId,
                year,
                month,
                fromDay,
                toDay,
                // departmentIds: depts,
              },
            }
          );
          console.log("API call parameters:", summaryRes)

          console.log("Monthly Complaint Summary:", summaryRes.data);
        const rawData =summaryRes?.data?.data || summaryRes?.data || [];
          if (rawData.length === 0) {
            alert("No record found for monthly complaint summary.");
            return;
          }
          console.log("Raw summary data:", rawData);

          const pdfData = rawData.map((entry) => {
            const counts = Array.from({ length: 31 }, (_, i) => {
              const dayKey = `DAY${i + 1}`;
              return entry.hasOwnProperty(dayKey) ? entry[dayKey] : 0;
            });

            return {
              department: entry.DEPTNAME,
              counts,
              days: Array.from({ length: 31 }, (_, i) => i + 1),
              COMPMONTH: entry.COMPMONTH,
              COMPYEAR: entry.COMPYEAR,
              COMPLSUBTYPE_SUBTUPE: entry.COMPLSUBTYPE_SUBTUPE,
            };
          });

          console.log("pdfData passed to MonthlySummaryPDF:", pdfData);

          // Generate PDF
          const blob = await pdf(
            <MonthwiseSummaryReport
              data={pdfData}
              fromDate={fromDate}
              toDate={toDate}
              corporationName={corporationName}
              corporationLogo={corporationLogo}
            />
          ).toBlob();
          saveAs(blob, `Monthly_Complaint_Summary_${month}_${year}.pdf`);
        } else {
          // Annual Report
          const year = moment(values.fromdate).year();
          const deptIds = Array.isArray(depts)
            ? depts.join(",")
            : String(depts);

          const annualRes = await axios.get(
            `${API_BASE_URL}/getMonthlyComplaintSummary`,
            {
              params: {
                year,
                ulbId,
                depts, // this matches your backend's expected param name
              },
            }
          );

          console.log("Annual Complaint Summary:", annualRes.data);
          const rawData = annualRes.data?.data || [];
          if (rawData.length === 0) {
            alert("No record found for annual complaint summary.");
            return;
          }
          const pdfData = rawData.map((entry) => {
            const counts = Array.from(
              { length: 12 },
              (_, i) => entry[`MONTH${i + 1}`] || 0
            );
            return {
              department: entry.DEPTNAME,
              counts,
              months: [
                "Jan",
                "Feb",
                "Mar",
                "Apr",
                "May",
                "Jun",
                "Jul",
                "Aug",
                "Sep",
                "Oct",
                "Nov",
                "Dec",
              ],
              COMPMONTH: entry.COMPMONTH,
              COMPYEAR: entry.COMPYEAR,
              COMPLSUBTYPE_SUBTUPE: entry.COMPLSUBTYPE_SUBTUPE,
            };
          });
          console.log("Transformed PDF Data:", pdfData);
          const blob = await pdf(
            <AnnualReportPDF
              pdfDataa={pdfData}
              fromDate={fromDate}
              toDate={toDate}
              corporationName={corporationName}
              corporationLogo={corporationLogo}
            />
          ).toBlob();
          saveAs(blob, `Annual_Complaint_Summary_${year}.pdf`);
        }

        resetForm();
        setDob(null);
        setDob2(null);
      } else {
        // handle and display response.data here (e.g., set to state for a table)
      }
    } catch (error) {
      console.error("Error in API call:", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
      setLoading(false);
    }
  };

  return (
    <div className="main">
      <Header />
      <Navbar />
      <div className="form-container">
        <HeaderLabel
          text={translate("Monthly Complaint Report")}
          className="header-label"
        />
        <hr />
        <Formik
          initialValues={{ radiobtn3: "", fromdate: "", todate: "" }}
          validationSchema={ValidationSchemas(translate).monthlysummery}
          onSubmit={handleSubmit}
        >
          {({ setFieldValue, resetForm }) => (
            <Form className="main-form">
              {/* Report Type Selection */}
              <div className="row justify-content-center align-items-start mb-3 gy-3">
                <div className="col-11 col-md-2">
                  <Label
                    text={
                      <>
                        {translate("Select Report Type")} :{" "}
                        <span className="required">*</span>
                      </>
                    }
                  />
                </div>
                <div className="col-11 col-md-5 mt-3">
                  <div className="radiobutton d-flex flex-column flex-md-row gap-3">
                    <label className="d-flex align-items-center gap-2">
                      <Field type="radio" name="radiobtn3" value="M" />
                      {translate("Monthly Report")}
                    </label>
                    <label className="d-flex align-items-center gap-2">
                      <Field type="radio" name="radiobtn3" value="Y" />
                      {translate("Annual Report")}
                    </label>
                  </div>
                  <ErrorMessage
                    name="radiobtn3"
                    component="div"
                    className="text-danger"
                  />
                </div>
              </div>

              {/* Date Selection */}
              <div className="row justify-content-center mb-3 gy-3">
                <div className="col-12 col-md-4">
                  <Label
                    className="mt-3"
                    text={
                      <>
                        {translate("From Date")} :{" "}
                        <span className="required">*</span>
                      </>
                    }
                  />
                  <CalendarIcon
                    name="fromdate"
                    setSelectedDate={(date) => {
                      setDob(date);
                      setFieldValue("fromdate", date);
                    }}
                    selectedDate={fromdate}
                    placeholder="DD/MM/YYYY"
                  />
                  <ErrorMessage
                    name="fromdate"
                    component="div"
                    className="text-danger"
                  />
                </div>

                <div className="col-12 col-md-4">
                  <Label
                    className="mt-3"
                    text={
                      <>
                        {translate("To Date")} :{" "}
                        <span className="required">*</span>
                      </>
                    }
                  />
                  <CalendarIcon
                    name="todate"
                    setSelectedDate={(date) => {
                      setDob2(date);
                      setFieldValue("todate", date);
                    }}
                    selectedDate={todate}
                    placeholder="DD/MM/YYYY"
                  />
                  <ErrorMessage
                    name="todate"
                    component="div"
                    className="text-danger"
                  />
                </div>
              </div>

              {/* Buttons */}
              <div className="button-group">
                <SaveButton type="submit" text={translate("Search")} />
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};
export default RptMonthlySummery;
