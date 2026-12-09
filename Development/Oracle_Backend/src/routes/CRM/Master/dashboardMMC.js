const express = require("express");
const router = express.Router();
const { 
    getComplaintStatusMMC, getComplaintsbylink, getPendingDeptAnalysis, getSecondmodal, getThirdmodal,
    getAdminLevelUsers

} = require("../../../controllers/CRM/Master/dashboardMMC");


router.post("/getComplaintStatusMMC", getComplaintStatusMMC);
router.post("/getComplaintsbylink", getComplaintsbylink);
router.post("/getPendingDeptAnalysis", getPendingDeptAnalysis);
router.post("/getSecondModalData", getSecondmodal);
router.post("/getThirdModalData", getThirdmodal);
router.post("/getAdminlevelusers", getAdminLevelUsers)

module.exports = router;