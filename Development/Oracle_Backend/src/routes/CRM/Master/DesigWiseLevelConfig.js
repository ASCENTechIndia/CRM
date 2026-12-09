const express = require("express");
const router = express.Router();
const { 
    getDesigWiseLevel, getDesignationByDept, getDesigWiseLevelById, getComplaintTypeConfig, getComplaintTypeConfigById, insertDesigWiseLevelConfig, insertComplaintLevelConfig 

} = require("../../../controllers/CRM/Master/DesigWiseLevelConfig");



router.post("/getDesigWiseLevel", getDesigWiseLevel);
router.post("/getDesignationByDept", getDesignationByDept);
router.post("/getDesigWiseLevelById", getDesigWiseLevelById);
router.post("/getComplaintTypeConfig", getComplaintTypeConfig);
router.post("/getComplaintTypeConfigById", getComplaintTypeConfigById);
router.post("/insertDesigWiseLevelConfig", insertDesigWiseLevelConfig);
router.post("/insertComplaintLevelConfig", insertComplaintLevelConfig);

module.exports = router;