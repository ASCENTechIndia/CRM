const express = require("express");
const router = express.Router();
const {fetchDepartmentsByUlbId,getDepartments,getRoles,getAssignUsers} = require("../../../controllers/CRM/Master/fetchDepartmentsByUlbId");

router.get("/fetchDepartmentsByUlbId", fetchDepartmentsByUlbId);
router.post("/getDepartments", getDepartments);
router.post("/getRoles", getRoles);
router.post("/getAssignUsers", getAssignUsers);
module.exports = router;
