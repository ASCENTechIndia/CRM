const express = require("express");
const router = express.Router();

//
const fetchLatestComplaint = require("./fetchLatestComplaint");
router.use("/",fetchLatestComplaint);

const fetchComplaintDocuments = require("./fetchComplaintDocuments");
router.use("/",fetchComplaintDocuments);

const fetchComplaintDocumentById = require("./fetchComplaintDocumentById");
router.use("/",fetchComplaintDocumentById);

const fetchComplaintSubtypes = require("./fetchComplaintSubtypes");
router.use("/",fetchComplaintSubtypes);

const fetchComplaintTypes = require("./fetchComplaintTypes");
router.use("/",fetchComplaintTypes);

const GetMasterConfdtls = require("./GetMasterConfdtls");
router.use("/",GetMasterConfdtls);

const fetchComplaintSubtypeConfig = require("./fetchComplaintSubtypeConfig");
router.use("/",fetchComplaintSubtypeConfig);

const aomcm_complaintauth_ins = require("./aomcm_complaintauth_ins");
router.use("/",aomcm_complaintauth_ins)//p

const getDeptConfig = require("./getDeptConfig");
router.use("/",getDeptConfig);

const getComplaintTypes = require("./getComplaintTypes");
router.use("/",getComplaintTypes);

const getActiveComplaintSubtypes = require("./getActiveComplaintSubtypes");
router.use("/",getActiveComplaintSubtypes);

const getComplaintAddress = require("./getComplaintAddress");
router.use("/",getComplaintAddress);

const getComplaintStatusDetails = require("./getComplaintStatusDetails");
router.use("/",getComplaintStatusDetails);

const getLatestServiceStatus = require("./getLatestServiceStatus");
router.use("/",getLatestServiceStatus);

const getComplaintImage = require("./getComplaintImage");
router.use("/",getComplaintImage);

const getComplaintDocuments = require("./getComplaintDocuments");
router.use("/",getComplaintDocuments);

const getComplaintDocumentById = require("./getComplaintDocumentById");
router.use("/",getComplaintDocumentById)

const aomcm_complaintsubtypeconfig_ins = require("./aomcm_complaintsubtypeconfig_ins");
router.use("/",aomcm_complaintsubtypeconfig_ins);//p

const getFilteredComplaints = require("./getFilteredComplaints");
router.use("/",getFilteredComplaints);

const getComplaintSubtypes_t = require("./getComplaintSubtypes_t");
router.use("/",getComplaintSubtypes_t);

const fetchPrabhagByUser = require("./fetchPrabhagByUser")
router.use("/",fetchPrabhagByUser);

const fetchComplaintTypes_t = require("./fetchComplaintTypes_t");
router.use("/",fetchComplaintTypes_t)

const fetchComplaintSubTypes_t = require("./fetchComplaintSubTypes_t");
router.use("/",fetchComplaintSubTypes_t);

const fetchComplaintImage = require("./fetchComplaintImage");
router.use("/",fetchComplaintImage);

const fetchComplaintDetails = require("./fetchComplaintDetails");
router.use("/",fetchComplaintDetails);

const fetchComplaintAssignmentDetails = require("./fetchComplaintAssignmentDetails");
router.use("/",fetchComplaintAssignmentDetails);

const fetchLatestComplaintStatus = require("./fetchLatestComplaintStatus");
router.use("/",fetchLatestComplaintStatus);

const fetchSmsComplaintDetails = require("./fetchSmsComplaintDetails");
router.use("/",fetchSmsComplaintDetails);

const fetchDepartmentDetails = require("./fetchDepartmentDetails");
router.use("/",fetchDepartmentDetails);

const getComplaintTypes_t = require("./getComplaintTypes_t");
router.use("/",getComplaintTypes_t);

const getComplaintTypes_tr = require("./getComplaintTypes_tr");
router.use("/",getComplaintTypes_tr);

const getComplaintSubtypes_tr = require("./getComplaintSubtypes_tr");
router.use("/",getComplaintSubtypes_tr);

const getActiveWards = require("./getActiveWards");
router.use("/",getActiveWards);

const getComplaintList = require("./getComplaintList");
router.use("/",getComplaintList);

const getWardList = require("./getWardList");
router.use("/",getWardList);

const getActivityTypes = require("./getActivityTypes");
router.use("/",getActivityTypes);

const getServiceStatuses = require("./getServiceStatuses");
router.use("/",getServiceStatuses);

const getComplaintDetails = require("./getComplaintDetails");
router.use("/",getComplaintDetails);

const getComplaintImage_t = require("./getComplaintImage_t");
router.use("/",getComplaintImage_t);

const getComplaintPdf = require("./getComplaintPdf");
router.use("/",getComplaintPdf);

const updateComplaintDoc = require("./updateComplaintDoc");
router.use("/",updateComplaintDoc);

const updateComplaintStatusImage = require('./updateComplaintStatusImage');
router.use("/",updateComplaintStatusImage);

const getZones = require("./getZones");
router.use("/",getZones);

const getWards = require("./getWards");
router.use("/",getWards);

const getDepartments = require("./getDepartments");
router.use("/",getDepartments);

const getInternalStatuses = require("./getInternalStatuses");
router.use("/",getInternalStatuses);

const getGuarRegRequirementDetails = require("./getGuarRegRequirementDetails");
router.use("/",getGuarRegRequirementDetails);

const getComplaintTypesfortran = require("./getComplaintTypesfortran");
router.use("/",getComplaintTypesfortran);

const getComplaintSubTypesfortrans = require("./getComplaintSubTypesfortrans");
router.use("/",getComplaintSubTypesfortrans);

const getDepartmentsWithComplaintSubtypes = require("./getDepartmentsWithComplaintSubtypes");
router.use("/",getDepartmentsWithComplaintSubtypes);

const getSourceMasters = require("./getSourceMasters");
router.use("/",getSourceMasters);

const getDepartmentsWithComplaintTypes = require("./getDepartmentsWithComplaintTypes");
router.use("/",getDepartmentsWithComplaintTypes);

const getActiveWardsfort = require("./getActiveWardsfort");
router.use("/",getActiveWardsfort);

const getUsersByDeptAndDesig = require("./getUsersByDeptAndDesig");
router.use("/",getUsersByDeptAndDesig);

const getDesignationsByDept = require("./getDesignationsByDept");
router.use("/",getDesignationsByDept);

const getDepartmentsByULB = require("./getDepartmentsByULB");
router.use("/",getDepartmentsByULB);

const getComplaintTypeConfig = require("./getComplaintTypeConfig");
router.use("/",getComplaintTypeConfig);

const getComplaintTypes_tran = require("./getComplaintTypes_tran");
router.use("/",getComplaintTypes_tran);

const getComplaintPdf_t = require("./getComplaintPdf_t");
router.use("/",getComplaintPdf_t);

const getComplaintImage_tra = require("./getComplaintImage_tra");
router.use("/",getComplaintImage_tra);

const getComplaintReport = require("./getComplaintReport");
router.use("/",getComplaintReport);

const getComplaintSubTypes = require("./getComplaintSubTypes");
router.use("/",getComplaintSubTypes);

const getComplaintStatusList = require("./getComplaintStatusList");
router.use("/",getComplaintStatusList);

const getComplaintTypes_trans = require("./getComplaintTypes_trans");
router.use("/",getComplaintTypes_trans);

const getComplaintDepartmentStats = require("./getComplaintDepartmentStats");
router.use("/",getComplaintDepartmentStats);

const getActiveWards_tr = require("./getActiveWards_tr");
router.use("/",getActiveWards_tr);

const getComplaintStatusLog = require("./getComplaintStatusLog");
router.use("/",getComplaintStatusLog);

const getComplaintDetails_tr = require("./getComplaintDetails_tr");
router.use("/",getComplaintDetails_tr);

const aomcm_userassignconfig_ins = require("./aomcm_userassignconfig_ins");
router.use("/",aomcm_userassignconfig_ins);//p

const aomcm_complaintmascom_ins  = require("./aomcm_complaintmascom_ins");
router.use("/",aomcm_complaintmascom_ins);//p

const aomcm_complainttypeconfig_ins = require("./aomcm_complainttypeconfig_ins");
router.use("/",aomcm_complainttypeconfig_ins);//p

const aoup_useraccess_ins = require("./aoup_useraccess_ins");
router.use("/",aoup_useraccess_ins);

const getUserMenu = require("./getUserMenu");
router.use("/",getUserMenu);

const getDesignations = require("./getDesignations");
router.use("/",getDesignations);

const getUserWardMapping = require("./getUserWardMapping");
router.use("/",getUserWardMapping);

const getUserDetails = require("./getUserDetails");
router.use("/",getUserDetails);

const getPrabhagList = require("./getPrabhagList");
router.use("/",getPrabhagList);

const getDeptList = require("./getDeptList");
router.use("/",getDeptList);

const getUsersByUlbAndDept = require("./getUsersByUlbAndDept");
router.use("/",getUsersByUlbAndDept);

const getDepartments_t = require("./getDepartments_t");
router.use("/",getDepartments_t);

const getUserDetails_tr = require("./getUserDetails_tr");
router.use("/",getUserDetails_tr);

const getMobileVersionInfo = require("./getMobileVersionInfo");
router.use("/",getMobileVersionInfo);

const aomcm_mobapkup_ins = require("./aomcm_mobapkup_ins");
router.use("/",aomcm_mobapkup_ins);//p

const getComplaintDetails_t = require("./getComplaintDetails_t");
router.use("/",getComplaintDetails_t);

const getRejectedComplaints= require("./getRejectedComplaints");
router.use("/",getRejectedComplaints);

const updateComplaintImage = require("./updateComplaintImage");
router.use("/",updateComplaintImage);

const updateComplaintPDF = require("./updateComplaintPDF");
router.use("/",updateComplaintPDF);

const getComplaintDetailsreject = require("./getComplaintDetailsreject");
router.use("/",getComplaintDetailsreject);

const getRejectedComplaintStatus = require("./getRejectedComplaintStatus");
router.use("/",getRejectedComplaintStatus);

const aomcm_monthly_ins = require("./aomcm_monthly_ins");
router.use("/",aomcm_monthly_ins);//p

const aoms_changepassword_ins = require("./aoms_changepassword_ins");
router.use("/",aoms_changepassword_ins);//p

const aomcm_usercrm_ins = require("./aomcm_usercrm_ins");
router.use("/",aomcm_usercrm_ins);//p

const getUserListByDepartment = require("./getUserListByDepartment");
router.use("/",getUserListByDepartment);

const getDepartmentsByOrgId = require("./getDepartmentsByOrgId");
router.use("/",getDepartmentsByOrgId);

const updateComplaintImage_t = require("./updateComplaintImage_t");
router.use("/",updateComplaintImage_t);

const updateComplaintPDF_t = require("./updateComplaintPDF_t");
router.use("/",updateComplaintPDF_t);

const getWardList_t = require("./getWardList_t");
router.use("/",getWardList_t);

const getComplaintList_t = require("./getComplaintList_t");
router.use("/",getComplaintList_t);

const getWardList_tra = require("./getWardList_tra");
router.use("/",getWardList_tra);

const getWardList_tran = require("./getWardList_tran");
router.use("/",getWardList_tran);

const getDepartmentList_t = require("./getDepartmentList_t");
router.use("/",getDepartmentList_t);

const getUserList = require("./getUserList");
router.use("/",getUserList);

const getDesignationList = require("./getDesignationList");
router.use("/",getDesignationList);

const getDesignationList_t = require("./getDesignationList");
router.use("/",getDesignationList_t);

const getUsersByDeptAndDesig_tr = require("./getUsersByDeptAndDesig_tr");
router.use("/",getUsersByDeptAndDesig_tr);

const getDesignationList_ = require("./getDesignationList_");
router.use("/",getDesignationList_);

const getComplaintPDF_e = require("./getComplaintPDF_e");
router.use("/",getComplaintPDF_e);

const updateComplaint = require("./updateComplaint");
router.use("/",updateComplaint);

const fetchDeptNameAndDeptId = require("./fetchDeptNameAndDeptId");
router.use("/", fetchDeptNameAndDeptId);

const FrmAssignComplaintList = require("./FrmAssignComplaintList");
router.use("/", FrmAssignComplaintList);

const getComplaintTypesByUlbId = require("./getComplaintTypesByUlbId");
router.use("", getComplaintTypesByUlbId);

const getComplaintSubtypesByUlbId = require("./getComplaintSubtypesByUlbId");
router.use("/", getComplaintSubtypesByUlbId);

const getLatestComplaintStatus = require("./getLatestComplaintStatus");
router.use("/", getLatestComplaintStatus);

const getAllDesignations = require("./getAllDesignations");
router.use("/", getAllDesignations);

const getMonthlyComplaintSummary = require("./getMonthlyComplaintSummary");
router.use("/", getMonthlyComplaintSummary);

const getComplaintSummary = require("./getComplaintSummary");
router.use("/", getComplaintSummary);

const aomcm_complaintdet_ins = require("./aomcm_complaintdet_ins");
router.use("/", aomcm_complaintdet_ins);//p

const getComplaintDetailsByCurrentStatus = require("./getComplaintDetailsByCurrentStatus");
router.use("/", getComplaintDetailsByCurrentStatus);

const getComplaintAddressDetails = require("./getComplaintAddressDetails.js");
router.use("/", getComplaintAddressDetails);

const getComplaintSubtypesDetails = require("./getComplaintSubtypesDetails.js");
router.use("/", getComplaintSubtypesDetails);

const getDesignationsByOrgAndDepts = require("./getDesignationsByOrgAndDepts.js");
router.use("/", getDesignationsByOrgAndDepts);

const aomcm_complprabhag_updt_ins = require("./aomcm_complprabhag_updt_ins");
router.use("/", aomcm_complprabhag_updt_ins);//p

const DesignationDetails = require("./getDesignationDetails.js");
router.use("/", DesignationDetails);

const getCorporationDetails = require("./getCorporationDetails");
router.use("/",getCorporationDetails);

const getComplaintCounts = require("./getComplaintCounts");
router.use("/", getComplaintCounts);

const deleteComplaintDoc = require("./deleteComplaintDoc");
router.use("/", deleteComplaintDoc);

const insertComplaintDocument = require("./insertComplaintDocument");
router.use("/",insertComplaintDocument);

const getComplaintList1 = require("./getComplaintList1");
router.use("/",getComplaintList1);

const getComplaintStatusLog1 = require("./getComplaintStatusLog1");
router.use("/", getComplaintStatusLog1);

const getDepartmentComplaintStatus = require("./getDepartmentComplaintStatus");
router.use("/", getDepartmentComplaintStatus);

const getDistinctWardId = require("./getDistinctWardId")
router.use("/", getDistinctWardId);


module.exports = router;
