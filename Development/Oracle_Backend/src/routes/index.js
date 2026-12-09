
const express = require("express");
const router = express.Router();

const fetchUserDepartments = require("./Admin/fetchUserDepartments.js");
router.use("/",fetchUserDepartments);

const fetchDepartmentComplaintData = require("./Admin/fetchDepartmentComplaintData.js");
router.use("/",fetchDepartmentComplaintData)

const authRoutes = require("./Admin/authRoutes");
router.use("/", authRoutes); 

const logoroutes = require("./Admin/logoroutes");
router.use("/", logoroutes);

const logoutRoutes = require("./Admin/logoutRoutes.js");
router.use("/", logoutRoutes);

const menurouted=require("./Admin/menuRoutes.js");
router.use("/",menurouted);

const fetchUserDetails = require("./Admin/fetchUserDetails.js");
router.use("/",fetchUserDetails)

//master
const Master = require("./CRM/Master/index.js");
router.use("/",Master);

//transaction
const Transaction = require("./CRM/Transaction/index.js");
router.use("/",Transaction);

//reports
const Reports = require("./CRM/Report/index.js");
router.use("/",Reports)


module.exports = router;
