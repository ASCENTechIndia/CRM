
const express = require("express");
const router = express.Router();

//
const test = require("./test");
router.use("/",test);

const fetchDepartments = require("./fetchDepartments");
router.use("/",fetchDepartments);

const fetchDepartmentById = require("./fetchDepartmentById");
router.use("/",fetchDepartmentById);

const fetchWardsByUlbId = require("./fetchWardsByUlbId");
router.use("/",fetchWardsByUlbId);

const fetchDepartmentsByUlbId = require("./fetchDepartmentsByUlbId");
router.use("/",fetchDepartmentsByUlbId);

const fetchSourceMaster = require("./fetchSourceMaster");
router.use("/",fetchSourceMaster);

const aomcm_departmentmaster_ins = require("./aomcm_departmentmaster_ins");
router.use("/",aomcm_departmentmaster_ins);//p

const aomcm_complaintmaster_ins = require("./aomcm_complaintmaster_ins");
router.use("/",aomcm_complaintmaster_ins)//p

const fetchComplaintSubTypes = require("./fetchComplaintSubTypes");
router.use("/",fetchComplaintSubTypes);

const fetchComplaintTypes = require("./fetchComplaintTypes");
router.use("/",fetchComplaintTypes);

const fetchDepartmentsconfig = require("./fetchDepartmentsconfig");
router.use("/",fetchDepartmentsconfig);

const getComplaintTypes = require("./getComplaintTypes");
router.use("/",getComplaintTypes);

const getDepartmentsByULB = require("./getDepartmentsByULB");
router.use("/",getDepartmentsByULB);

const getComplaintTypeById = require("./getComplaintTypeById");
router.use("/",getComplaintTypeById);

const aomcm_complainttpe_ins = require("./aomcm_complainttpe_ins");
router.use("/",aomcm_complainttpe_ins)//p

const getDepartments = require("./getDepartments");
router.use("/",getDepartments);

const getComplaintTypesmasterlist = require("./getComplaintTypesmasterlist");
router.use("/",getComplaintTypesmasterlist);

const getComplaintSubtypes = require("./getComplaintSubtypes");
router.use("/",getComplaintSubtypes);

const getDepartments_subtypemaster = require("./getDepartments_subtypemaster");
router.use("/",getDepartments_subtypemaster);

const getComplaintSubTypeDetails = require("./getComplaintSubTypeDetails");
router.use("/",getComplaintSubTypeDetails);

const getComplaintTypes_subtypemaster = require("./getComplaintTypes_subtypemaster");
router.use("/",getComplaintTypes_subtypemaster);

const getCorporations = require("./getCorporations");
router.use("/",getCorporations);

const getDepartmentsdept = require("./getDepartmentsdept");
router.use("/",getDepartmentsdept);

const getUserList = require("./getUserList");
router.use("/",getUserList);

const  getUserDeptDetails = require("./getUserDeptDetails");
router.use("/",getUserDeptDetails);

const aomcm_usercrmdeptConfig_ins = require("./aomcm_usercrmdeptConfig_ins");
router.use("/",aomcm_usercrmdeptConfig_ins);//p

const aomcm_complaintsub_ins = require("./aomcm_complaintsub_ins");
router.use("/",aomcm_complaintsub_ins)//p

const dashboard = require("./dashboard");
router.use("/",dashboard);

const dashboardMMC = require("./dashboardMMC");
router.use("/",dashboardMMC);

const DesigWiseLevelConfig=require("./DesigWiseLevelConfig");
router.use("/",DesigWiseLevelConfig)

module.exports = router;
