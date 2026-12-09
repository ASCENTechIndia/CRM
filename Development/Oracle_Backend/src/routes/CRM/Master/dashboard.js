const express = require("express");
const router = express.Router();
const { 
    getComplaintSources,getComplaintStatuses,getResolutionSummary,getMonthlyCSAT,
  getComplaintAging,
  getMonthlyResolved,getAgentPerformance,
  getComplaintDetailsByUlb,
getComplaintStatusesULBID

} = require("../../../controllers/CRM/Master/dashboard");


router.post("/GetComplaintSources", getComplaintSources);
router.post("/GetComplaintStatuses", getComplaintStatuses);
router.post("/GetResolutionSummary", getResolutionSummary);
router.post("/GetMonthlyCSAT", getMonthlyCSAT);
router.post("/GetComplaintAging", getComplaintAging);
router.post("/GetMonthlyResolved", getMonthlyResolved);
router.post("/GetAgentPerformance", getAgentPerformance);
router.post("/getComplaintDetailsByUlb", getComplaintDetailsByUlb);
router.post("/getComplaintStatusesULBID", getComplaintStatusesULBID);

module.exports = router;