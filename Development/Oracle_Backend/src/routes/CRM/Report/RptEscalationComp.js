const express = require("express");
const router = express.Router();
const {getPendingSummary,getComplaintDetailsByDept,getLevels,getPendingDetails,
    getAgingComplaintSummary,getcompAnalysisMMC,getCompReportMMC,getDepartmentDetails
} = require("../../../controllers/CRM/Report/RptEscalationComp");

router.post("/getPendingSummary", getPendingSummary);
router.post("/getComplaintDetailsByDept", getComplaintDetailsByDept);
router.get("/getLevels", getLevels);
router.post("/getPendingDetails",getPendingDetails)
router.post("/getAgingComplaintSummary", getAgingComplaintSummary);
router.post("/getDepartmentDetails",getDepartmentDetails)

router.post("/getcompAnalysisMMC", getcompAnalysisMMC);
router.post("/getCompReportMMC", getCompReportMMC);

module.exports = router;
