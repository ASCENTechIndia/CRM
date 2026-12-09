const express = require("express");
const router = express.Router();

//
const fetchMonthlyComplaintSummary = require("./fetchMonthlyComplaintSummary");
router.use("/",fetchMonthlyComplaintSummary);

const fetchWardList = require("./fetchWardList");
router.use("/",fetchWardList);

const fetchClosedComplaints = require("./fetchClosedComplaints");
router.use("/",fetchClosedComplaints);

const fetchDepartmentConfig = require("./fetchDepartmentConfig");
router.use("/",fetchDepartmentConfig)

const fetchWardDetails = require("./fetchWardDetails");
router.use("/",fetchWardDetails);

const fetchComplaintStatus= require("./fetchComplaintStatus");
router.use("/",fetchComplaintStatus);

const fetchComplaintDetails = require("./fetchComplaintDetails");
router.use("/",fetchComplaintDetails);

const fetchComplaintSubtypes = require("./fetchComplaintSubtypes");
router.use("/",fetchComplaintSubtypes);

const fetchComplaintTypes = require("./fetchComplaintTypes");
router.use("/",fetchComplaintTypes);

const fetchWebServiceUserIds = require("./fetchWebServiceUserIds");
router.use("/",fetchWebServiceUserIds);

const fetchWebServiceMethodNames = require("./fetchWebServiceMethodNames");
router.use("/",fetchWebServiceMethodNames);

const fetchWebServiceLogs = require("./fetchWebServiceLogs");
router.use("/",fetchWebServiceLogs);

const fetchWardDetailsreports = require("./fetchWardDetailsreports");
router.use("/",fetchWardDetailsreports)

const fetchComplaintStatusesreport = require("./fetchComplaintStatusesreport")
router.use("/",fetchComplaintStatusesreport);

const fetchDepartments = require("./fetchDepartments");
router.use("/",fetchDepartments);

const fetchFilteredDepartments = require("./fetchFilteredDepartments");
router.use("/",fetchFilteredDepartments);


const fetchComplaintReport = require("./fetchComplaintReport");
router.use("/",fetchComplaintReport);

const fetchComplaintSubtypesreport = require("./fetchComplaintSubtypesreport");
router.use("/",fetchComplaintSubtypesreport);

const fetchWards = require("./fetchWards");
router.use("/",fetchWards);

const fetchUsersByDept= require("./fetchUsersByDept");
router.use("/",fetchUsersByDept);

const fetchUserComplaintSummary = require("./fetchUserComplaintSummary");
router.use("/",fetchUserComplaintSummary);

// const fetchDepartmentComplaintSummary = require("./fetchdep");
// router.use("/",fetchDepartmentComplaintSummary)

const fetchClosedComplaintDetails = require("./fetchClosedComplaintDetails");
router.use("/",fetchClosedComplaintDetails);

const fetchComplaintStatusSummary = require("./fetchComplaintStatusSummary");
router.use("/",fetchComplaintStatusSummary);

const fetchComplaintTypeStatusSummary = require("./fetchComplaintTypeStatusSummary");
router.use("/",fetchComplaintTypeStatusSummary);

const fetchComplaintSubTypeStatusSummary = require("./fetchComplaintSubTypeStatusSummary");
router.use("/",fetchComplaintSubTypeStatusSummary);

const fetchDeptConfig = require("./fetchDeptConfig");
router.use("/",fetchDeptConfig);

const fetchComplaintSummary = require("./fetchComplaintSummary");
router.use("/",fetchComplaintSummary);

const fetchAgingComplaintDetails = require("./fetchAgingComplaintDetails");
router.use("/",fetchAgingComplaintDetails)

const RptEscalationComp = require("./RptEscalationComp");
router.use("/",RptEscalationComp);

module.exports = router;
