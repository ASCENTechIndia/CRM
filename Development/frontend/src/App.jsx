import { useState } from 'react'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./Pages/Dashboard/DashBoard/DashBord";
import Login from "../src/HOC/Login/Login"
import ProtectedRoute from "./HOC/ProtectedRoute.jsx";
import './App.css'
import FrmUserList from './Pages/CRM/Master/FrmUserList/FrmUserList';
import FrmUserMaster from './Pages/CRM/Master/FrmUserMaster/FrmUserMaster';
import FrmComEntryMst from './Pages/CRM/Master/FrmComEntryMst/FrmComEntryMst';
import FrmComplaintMasterConfig from './Pages/CRM/Master/FrmComplaintMasterConfig/FrmComplaintMasterConfig';
import FrmComplainSubtypeConfig from './Pages/CRM/Master/FrmComplainSubtypeConfig/FrmComplainSubtypeConfig';
import FrmCompSubTypeMasterList from './Pages/CRM/Master/FrmCompSubTypeMasterList/FrmCompSubTypeMasterList';
import FrmCompSubTypeMaster from './Pages/CRM/Master/FrmCompSubTypeMaster/FrmCompSubTypeMaster';
import FrmAssignComplaintList from './Pages/CRM/Authorization/FrmAssignComplaintList/FrmAssignComplaintList';
import FrmCompStatusList from './Pages/CRM/Authorization/FrmCompStatusList/FrmCompStatusList';
import FrmChangePassword from './Pages/CRM/Admin/FrmChangePassword/FrmChangePassword';
import FrmMenuAccess from './Pages/CRM/Admin/FrmMenuAccess/FrmMenuAccess';
import FrmMenuAccessMst from './Pages/CRM/Admin/FrmMenuAccessMst/FrmMenuAccessMst';
import FrmMobVersionUp from './Pages/CRM/Admin/FrmMobVersionUp/FrmMobVersionUp';
import FrmResetPassword from './Pages/CRM/Admin/FrmResetPassword/FrmResetPassword';

import FrmDepartmentMasterList from "./Pages/CRM/Master/FrmDepartmentMasterList/FrmDepartmentMasterList";
import FrmDepartmentMaster from "./Pages/CRM/Master/FrmDepartmentMaster/FrmDepartmentMaster";
import FrmComplaintTypeMasterList from "./Pages/CRM/Master/FrmComplaintTypeMasterList/FrmComplaintTypeMasterList";
import FrmComplaintTypeMaster from "./Pages/CRM/Master/FrmComplaintTypeMaster/FrmComplaintTypeMaster";
import FrmComplaintAuthorizationList from "./Pages/CRM/Authorization/FrmComplaintAuthorizationList/FrmComplaintAuthorizationList"
import FrmComplaintAuthorizationMst from "./Pages/CRM/Authorization/FrmComplaintAuthorisationMst/FrmComplaintAuthorisationMst";
import RptMonthlySummery from "./Pages/CRM/Report/RptMonthlySummery/RptMonthlySummery";
import RptComplaintClosedDet from "./Pages/CRM/Report/RptComplaintcloseddet/RptComplaintcloseddet";
import RptWebSerLog from "./Pages/CRM/Report/RptWebSerLog/RptWebSerLog";
import RptComplaintDet from "./Pages/CRM/Report/RptComplaintDet/RptComplaintDet";
import RptUserCompDet from "./Pages/CRM/Report/RptUserComplaintDet/RptUserComplaintDet";
import RptComplaintStatusList from "./Pages/CRM/Report/RptComplaintStatusList/RptComplaintStatusList";
import RptComplaintType from "./Pages/CRM/Report/RptComplaintType/RptComplaintType";
import RptDeptComplaintSubType from "./Pages/CRM/Report/RptDeptComplaintSubType/RptDeptComplaintSubType";
import RptCompAgingReport from './Pages/CRM/Report/RptCompAgingReport/RptCompAgingReport';
import RptSearchComp from './Pages/CRM/Report/RptSearchComp/RptSearchComp';
import FrmUserDeptConfig from './Pages/CRM/Master/FrmUserDeptConfig/FrmUserDeptConfig';
import FrmUserAssignConfig from './Pages/CRM/Master/FrmUserAssignConfig/FrmUserAssignConfig';
import FrmAssignComplaintMst from "./Pages/CRM/Authorization/FrmAssignComplaintMst/FrmAssignComplaintMst";
import FrmComEntryCom from "./Pages/CRM/Master/FrmComEntryCom/FrmComEntryCom";
import RptGrievance from "./Pages/CRM/Report/RptGrievance/RptGrievance";
import FrmCompEntryList from "./Pages/CRM/Report/FrmCompEntryList/FrmCompEntryList";
import FrmCompRejectDtls from "./Pages/CRM/Report/FrmCompRejectDtls/FrmCompRejectDtls";
import RptSingleCompDetails from './Pages/CRM/Report/RptSingleCompDetails/RptSingleCompDetails';
import RptSingleCompRejctDetails from "./Pages/CRM/Report/RptSingleCompRejctDetails/RptSingleCompRejctDetails";
import FrmCompListWise from "./Pages/CRM/Report/FrmCompListWise/FrmCompListWise";
import FrmCompStatusUpd from './Pages/CRM/Authorization/FrmCompStatusUpd/FrmCompStatusUpd';
import FrmSearchComplaintStatus from './Pages/CRM/Master/FrmSearchComplaintStatus/FrmSearchComplaintStatus';
import FrmComplaintEntry from './Pages/CRM/Master/FrmComplaintEntry/FrmComplaintEntry';
import FrmSearchComplaintDetails from './Pages/CRM/Master/FrmSearchComplaintDetails/FrmSearchComplaintDetails';
import useDynamicFavicon from "./Hooks/useDynamicFavicon";
import DashBoardMMC from './Pages/Dashboard/DashBoard/DashBoardMMC.jsx';
import FrmDashCompDetailMMC from './Pages/Dashboard/Middle Cards MMC/FrmDashCompDetailMMC.jsx';
import FrmAICRMReport from './Pages/CRM/Report/FrmAICRMReport/FrmAICRMReport.jsx';
import RptEscalationComp from './Pages/CRM/Report/RptEscalationComp/RptEscalationComp.jsx';
import FrmDesigWiseLevelConfigList from './Pages/CRM/Master/FrmDesigWiseLevelConfigList/FrmDesigWiseLevelConfigList.jsx';
import FrmDesigWiseLevelConfigMst from './Pages/CRM/Master/FrmDesigWiseLevelConfigMst/FrmDesigWiseLevelConfigMst.jsx';
import FrmComplaintTypeConfigList from './Pages/CRM/Master/FrmComplaintTypeConfigList/FrmComplaintTypeConfigList.jsx';
import FrmComplaintTypeConfig from './Pages/CRM/Master/FrmComplaintTypeConfig/FrmComplaintTypeConfig.jsx';
import RptCompAgingReportNew from './Pages/CRM/Report/RptCompAgingReportNew/RptCompAgingReportNew.jsx';
import FrmDashCompAgingDetails from './Pages/CRM/Report/RptCompAgingReportNew/FrmDashCompAgingDetails.jsx';
import SilentLogin from './Pages/SilentLogin/SilentLogin.jsx';
// import RequireAuth from './RequireAuth.jsx';
import  FrmAIComplaintEntry from './Pages/CRM/Master/FromComplaintEntryAI/FrmAIComplaintEntry.jsx'
import AICitizenLogin from './HOC/AICitizenLogin/AICitizenLogin.jsx';
import AIProtectedRoute from './HOC/AIProtectedRoute.jsx';
import CitizenDashboardAi from './Pages/Dashboard/CitizenDashboardAi/CitizenDashboardAi.jsx';
import CitizenDashboardStatusAi from './Pages/Dashboard/CitizenDashboardAi/CitizenDashboardStatusAi.jsx';
import FrmComplaintStatusAi from './Pages/CRM/Master/FrmComplaintStatusAi/FrmComplaintStatusAi.jsx';
import AIOfficerLogin from './HOC/AICitizenLogin/AIOfficerLogin.jsx';
import FrmComplaintQueue from './Pages/CRM/Master/FrmComplaintQueue/FrmComplaintQueue.jsx';
import FrmComplaintDetailsAi from './Pages/CRM/Master/FrmComplaintDetailsAi/FrmComplaintDetailsAi.jsx';
import FrmMyComplaintAi from './Pages/CRM/Master/FrmMyComplaintAi/FrmMyComplaintAi.jsx';
import OfficerOverviewDashboardAi from './Pages/Dashboard/OfficerOverviewDashboardAi/OfficerOverviewDashboardAi.jsx';
import FrmCorporatorOverviewAi from './Pages/CRM/Master/FrmCorporatorOverviewAi/FrmCorporatorOverviewAi.jsx';

import AICorporatorLogin from './HOC/AICitizenLogin/AICorporatorLogin.jsx';
import FrmCorporatorInsightAi from './Pages/CRM/Master/FrmCorporatorInsightAi/FrmCorporatorInsightAi.jsx';
import FrmCorporatorComplaintAi from './Pages/CRM/Master/FrmCorporatorComplaintAi/FrmCorporatorComplaintAi.jsx';
import FrmCorporatorComplaintDetailsAi from './Pages/CRM/Master/FrmCorporatorComplaintDetailsAi/FrmCorporatorComplaintDetailsAi.jsx';
function App() {
   const hostname = window.location.hostname;
const module = hostname.split('.')[0]; 
const ulbId = Number(localStorage.getItem("ulbId"));
  useDynamicFavicon();
  return (
    <>
 {/*<BrowserRouter>
        <Routes>
        <Route path="/" element={<Login module={module} />} />
      <Route path="/FrmSearchComplaintDetails" element={<RequireAuth module={module}><FrmSearchComplaintDetails /></RequireAuth>} />
        <Route path="/Admin/FrmUserList" element={<RequireAuth module={module}><FrmUserList /></RequireAuth>} />
        <Route path="/Admin/FrmUserMaster" element={<RequireAuth module={module}><FrmUserMaster /></RequireAuth>} />
        <Route path="/Masters/FrmCompEntryMst" element={<RequireAuth module={module}><FrmComEntryMst /></RequireAuth>} />
        <Route path="/Masters/FrmComplaintMasterConfig" element={<RequireAuth module={module}><FrmComplaintMasterConfig /></RequireAuth>} />
        <Route path="/Transactions/FrmComplainSubtypeConfig" element={<RequireAuth module={module}><FrmComplainSubtypeConfig /></RequireAuth>} />
        <Route path="/Masters/FrmCompSubTypeMasterList" element={<RequireAuth module={module}><FrmCompSubTypeMasterList /></RequireAuth>} />
        <Route path="/Masters/FrmCompSubTypeMaster" element={<RequireAuth module={module}><FrmCompSubTypeMaster /></RequireAuth>} />
        <Route path="/Transactions/FrmAssignComplaintList" element={<RequireAuth module={module}><FrmAssignComplaintList /></RequireAuth>} />
        <Route path="/Transactions/FrmCompStatusList" element={<RequireAuth module={module}><FrmCompStatusList /></RequireAuth>} />
        <Route path="/Admin/FrmChangePassword" element={<RequireAuth module={module}><FrmChangePassword /></RequireAuth>} />
        <Route path="/Admin/FrmMenuAccess" element={<RequireAuth module={module}><FrmMenuAccess /></RequireAuth>} />
        <Route path="/Admin/MenuAccessMst" element={<RequireAuth module={module}><FrmMenuAccessMst /></RequireAuth>} />
        <Route path="/Admin/FrmMobVersionUp" element={<RequireAuth module={module}><FrmMobVersionUp /></RequireAuth>} />
        <Route path="/Admin/FrmResetPassword" element={<RequireAuth module={module}><FrmResetPassword /></RequireAuth>} />
        <Route path="/Reports/RptSearchComp" element={<RequireAuth module={module}><RptSearchComp /></RequireAuth>} />
        <Route path="/Reports/RptCompAgingReport" element={<RequireAuth module={module}><RptCompAgingReport /></RequireAuth>} />
        <Route path="/Masters/FrmUserDeptConfig" element={<RequireAuth module={module}><FrmUserDeptConfig /></RequireAuth>} />
        <Route path="/Masters/FrmUserAssignConfig" element={<RequireAuth module={module}><FrmUserAssignConfig /></RequireAuth>} />
        <Route path="/Reports/RptSingleCompDetails" element={<RequireAuth module={module}><RptSingleCompDetails /></RequireAuth>} />
        <Route path="/FrmSearchComplaintStatus" element={<RequireAuth module={module}><FrmSearchComplaintStatus /></RequireAuth>} />
        <Route path="/Transactions/FrmAssignComplaintMst" element={<RequireAuth module={module}><FrmAssignComplaintMst /></RequireAuth>} />
        <Route path="/FrmCompListWise" element={<RequireAuth module={module}><FrmCompListWise /></RequireAuth>} />
        <Route path="/Transactions/FrmCompStatusUpd" element={<RequireAuth module={module}><FrmCompStatusUpd /></RequireAuth>} />
        <Route path="/Masters/frmCompEntryCom" element={<RequireAuth module={module}><FrmComEntryCom /></RequireAuth>} />
        <Route path="/RptSingleCompRejctDetails" element={<RequireAuth module={module}><RptSingleCompRejctDetails /></RequireAuth>} />
          <Route path="/Reports/RptGrievance" element={<RequireAuth module={module}><RptGrievance /></RequireAuth>} />
          <Route path="/Reports/FrmCompRejectDtls" element={<RequireAuth module={module}><FrmCompRejectDtls /></RequireAuth>} />
          <Route path="/Reports/FrmCompEntryList" element={<RequireAuth module={module}><FrmCompEntryList /></RequireAuth>} />
           <Route path="/Masters/FrmDepartmentMasterList" element={<RequireAuth module={module}><FrmDepartmentMasterList /></RequireAuth>} />
          <Route path="/Masters/FrmDepartmentMaster" element={<RequireAuth module={module}><FrmDepartmentMaster /></RequireAuth>} />
          <Route path="/Masters/FrmComplaintTypeMasterList" element={<RequireAuth module={module}><FrmComplaintTypeMasterList /></RequireAuth>} />
          <Route path="/Masters/FrmComplaintTypeMaster" element={<RequireAuth module={module}><FrmComplaintTypeMaster /></RequireAuth>} />
          <Route path="/Transactions/FrmComplaintAuthorisationList" element={<RequireAuth module={module}><FrmComplaintAuthorizationList /></RequireAuth>} />
          <Route path="/Transactions/FrmComplaintAuthorisationMst" element={<RequireAuth module={module}><FrmComplaintAuthorizationMst /></RequireAuth>} />
          <Route path="/Reports/RptMonthlyComplaintCount" element={<RequireAuth module={module}><RptMonthlySummery /></RequireAuth>} />
          <Route path="/Reports/RptCompCloseDetails" element={<RequireAuth module={module}><RptComplaintClosedDet /></RequireAuth>} />
          <Route path="/Reports/RptWebSerLog" element={<RequireAuth module={module}><RptWebSerLog /></RequireAuth>} />
          <Route path="/Reports/RptCompDetails" element={<RequireAuth module={module}><RptComplaintDet /></RequireAuth>} />
          <Route path="/Reports/RptUsersCompStatus" element={<RequireAuth module={module}><RptUserCompDet /></RequireAuth>} />
          <Route path="/Reports/RptComplaintStatusList" element={<RequireAuth module={module}><RptComplaintStatusList /></RequireAuth>} />
          <Route path="/Reports/RptDeptComplaintType" element={<RequireAuth module={module}><RptComplaintType /></RequireAuth>} />
          <Route path="/Reports/RptDeptComplaintSubType" element={<RequireAuth module={module}><RptDeptComplaintSubType /></RequireAuth>} />
          {/* <Route path="/FrmComplaintEntry" element={<RequireAuth module={module}><FrmComplaintEntry /></RequireAuth>} /> 
          <Route path="/dashboard" element={<RequireAuth module={module}><Dashboard /></RequireAuth>} />
         
           
              <Route path='/FrmComplaintEntry' element={<FrmComplaintEntry />} />
         <Route path='/FrmSearchComplaintStatus' element={<FrmSearchComplaintStatus />} />
          <Route path='/FrmSearchComplaintDetails' element={<FrmSearchComplaintDetails />} />
          </Routes>
        </BrowserRouter>*/}

      <BrowserRouter>
        <Routes>
        <Route path="/" element={<Login />} />

        <Route path="/*" element={<ProtectedRoute>
            <Routes>
      {/* <Route path="/FrmSearchComplaintDetails" element={<FrmSearchComplaintDetails />} /> */}
        <Route path="/Admin/FrmUserList" element={<FrmUserList />} />
        <Route path="/Admin/FrmUserMaster" element={<FrmUserMaster />} />
        <Route path="/Masters/FrmCompEntryMst" element={<FrmComEntryMst />} />
        <Route path="/Masters/FrmComplaintMasterConfig" element={<FrmComplaintMasterConfig />} />
        <Route path="/Transactions/FrmComplainSubtypeConfig" element={<FrmComplainSubtypeConfig />} />
        <Route path="/Masters/FrmCompSubTypeMasterList" element={<FrmCompSubTypeMasterList />} />
        <Route path="/Masters/FrmCompSubTypeMaster" element={<FrmCompSubTypeMaster />} />
        <Route path="/Transactions/FrmAssignComplaintList" element={<FrmAssignComplaintList />} />
        <Route path="/Transactions/FrmCompStatusList" element={<FrmCompStatusList />} />
        <Route path="/Admin/FrmChangePassword" element={<FrmChangePassword />} />
        <Route path="/Admin/FrmMenuAccess" element={<FrmMenuAccess />} />
        <Route path="/Admin/MenuAccessMst" element={<FrmMenuAccessMst />} />
        <Route path="/Admin/FrmMobVersionUp" element={<FrmMobVersionUp />} />
        <Route path="/Admin/FrmResetPassword" element={<FrmResetPassword />} />
        <Route path="/Reports/RptSearchComp" element={<RptSearchComp />} />
        <Route path="/Reports/RptCompAgingReport" element={<RptCompAgingReport />} />
        <Route path="/Masters/FrmUserDeptConfig" element={<FrmUserDeptConfig />} />
        <Route path="/Masters/FrmUserAssignConfig" element={<FrmUserAssignConfig />} />
        <Route path="/Reports/RptSingleCompDetails" element={<RptSingleCompDetails />} />
        {/* <Route path="/FrmSearchComplaintStatus" element={<FrmSearchComplaintStatus />} /> */}


        <Route path="/Transactions/FrmAssignComplaintMst" element={<FrmAssignComplaintMst />} />
        <Route path="/FrmCompListWise" element={<FrmCompListWise />} />
        <Route path="/Transactions/FrmCompStatusUpd" element={<FrmCompStatusUpd />} />
        <Route path="/Masters/frmCompEntryCom" element={<FrmComEntryCom />} />
        <Route path="/RptSingleCompRejctDetails" element={<RptSingleCompRejctDetails />} />
          <Route path="/Reports/RptGrievance" element={<RptGrievance />} />
          <Route path="/Reports/FrmCompRejectDtls" element={<FrmCompRejectDtls />} />
          <Route path="/Reports/FrmCompEntryList" element={<FrmCompEntryList />} />
           <Route path="/Masters/FrmDepartmentMasterList" element={<FrmDepartmentMasterList />} />
          <Route path="/Masters/FrmDepartmentMaster" element={<FrmDepartmentMaster />} />
          <Route path="/Masters/FrmComplaintTypeMasterList" element={<FrmComplaintTypeMasterList />} />
          <Route path="/Masters/FrmComplaintTypeMaster" element={<FrmComplaintTypeMaster />} />
          <Route path="/Transactions/FrmComplaintAuthorisationList" element={<FrmComplaintAuthorizationList />} />
         <Route path="/Transactions/FrmComplaintAuthorisationMst" element={<FrmComplaintAuthorizationMst />} />
          <Route path="/Reports/RptMonthlyComplaintCount" element={<RptMonthlySummery />} />
          <Route path="/Reports/RptCompCloseDetails" element={<RptComplaintClosedDet />} />
          <Route path="/Reports/RptWebSerLog" element={<RptWebSerLog />} />
          <Route path="/Reports/RptCompDetails" element={<RptComplaintDet />} />
          <Route path="/Reports/RptUsersCompStatus" element={<RptUserCompDet />} />
          <Route path="/Reports/RptComplaintStatusList" element={<RptComplaintStatusList />} />
          <Route path="/Reports/RptDeptComplaintType" element={<RptComplaintType />} />
          <Route path="/Reports/RptDeptComplaintSubType" element={<RptDeptComplaintSubType />} />
          <Route path='/Reports/frmAICRMReport' element={<FrmAICRMReport /> } />
          {/* <Route path="/FrmComplaintEntry" element={<FrmComplaintEntry />} />  */}
         <Route path="/dashboard"
            element={
              ulbId === 770 || ulbId === 1630 ? <DashBoardMMC /> : <Dashboard />
            }
          />
           <Route path="/dashboard/FrmDashCompDetailMMC" element={<FrmDashCompDetailMMC />} />
          <Route path="/Reports/RptEscalationComp" element={<RptEscalationComp />} />
          <Route path="/Masters/FrmDesigWiseLevelConfigList" element={<FrmDesigWiseLevelConfigList />} />
          <Route path="/Masters/FrmDesigWiseLevelConfigMst" element={<FrmDesigWiseLevelConfigMst />} />
          <Route path="/Masters/FrmComplaintTypeConfigList" element={<FrmComplaintTypeConfigList />} />
          <Route path="/Masters/FrmComplaintTypeConfig" element={<FrmComplaintTypeConfig />} />
          <Route path="/Reports/RptCompAgingReportNew" element={<RptCompAgingReportNew />} />
          <Route path="/HomePage/frmDashCompAgingdetails" element={<FrmDashCompAgingDetails />} />
           </Routes>
        </ProtectedRoute>
           }/>

          <Route path='/FrmComplaintEntry' element={<FrmComplaintEntry />} />
         <Route path='/FrmSearchComplaintStatus' element={<FrmSearchComplaintStatus />} />
          <Route path='/FrmSearchComplaintDetails' element={<FrmSearchComplaintDetails />} />
          <Route path='/silent-login' element={<SilentLogin />} />


          <Route path="/citizen/login" element={<AICitizenLogin />} />
          <Route path="/officer/login" element={<AIOfficerLogin />} />
          <Route path="/corporator/login" element={<AICorporatorLogin />}/>

          <Route element={<AIProtectedRoute />}>
          <Route path='/citizen/dashboard-ai' element={<CitizenDashboardAi/>}/>
          <Route path='/citizen/citizen-status-ai' element={<CitizenDashboardStatusAi/>}/>
          <Route path="/citizen/FrmComplaintEntry-ai" element={<FrmAIComplaintEntry />} />
          <Route path="/citizen/complaint-status-ai" element={<FrmComplaintStatusAi />} />
          <Route path="/citizen/my-complaint" element={<FrmMyComplaintAi />} />

          <Route path="/officer/complaint-queue" element={<FrmComplaintQueue />} />
          <Route path="/officer/complaint-details" element={<FrmComplaintDetailsAi />} />
          <Route path="/officer/overview-dashboard" element={<OfficerOverviewDashboardAi />} />

          
          <Route path="/corporator/overview" element={<FrmCorporatorOverviewAi />} />
          <Route path="/corporator/insight" element={<FrmCorporatorInsightAi />} />
          <Route path="/corporator/complaint" element={<FrmCorporatorComplaintAi />} />
          <Route path="/corporator/complaint-details" element={<FrmCorporatorComplaintDetailsAi />} />


          </Route>

          </Routes>
        </BrowserRouter> 
        
    </>
  )
}

export default App