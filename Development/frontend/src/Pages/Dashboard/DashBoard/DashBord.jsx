
import React, { useEffect, useState } from "react";
import Header from "../../../HOC/Header/Header";
import Navbar from "../../../HOC/Navbar/Navbar";
import CardComponent from "../Middle Cards/CardComponent";
import PieChartCard from "../Last Cards/PieChaRTCard";
import BarChartCard from "../Last Cards/BarChartCard";
import DoughnutChartCard from "../Last Cards/DoughnutChartCard";
import SchemeOverviewCard from "../Last Cards/SchemeOverviewCard";
import LineChart from "../Middle Cards/LineChart";
import Card from "../Card/DashBoard_Card";
import { FaUsers } from "react-icons/fa";
import { jwtDecode } from "jwt-decode"; // Import jwt-decode
import "./DashBoard.css";
import { useLanguage } from "../../../Context/LanguageProvider";
import { useAuth } from "../../../Context/AuthContext";
import axios from "axios";
import { FaArrowCircleLeft } from "react-icons/fa";
import Table from "../../../Components/Table/Table";

const DashBoard = () => {
  const [username, setUsername] = useState(""); // State to store the username
   const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
   const {user}=useAuth();
    const ulbId = user?.ulbId;
      const deptId = user?.deptId ;
  const desgId = user?.designId;
  const depts=user?.depts;
      const { translate } = useLanguage();
      const [totalCount, setTotalCount] = useState(0);
      const [closedCount, setClosedCount] = useState(0);
      const [pendingAssignCount, setPendingAssignCount] = useState(0);
      const [assignedCount, setAssignedCount] = useState(0);
        const [escalationCount, setEscalationCount] = useState(0);
          const [tableData, setTableData] = useState([]);
        const [selectedType, setSelectedType] = useState("CRM");
        const [showModal, setShowModal] = useState(false);
        const [pendingData, setPendingData] = useState([]);
        const [showSecondModal, setShowSecondModal] = useState(false);
        const [secondData, setSecondData] = useState([]);
        const [selectedDept, setSelectedDept] = useState(null);
        const [showThirdModal, setShowThirdModal] = useState(false);
        const [thirdData, setThirdData] = useState([]);
        const [selectedCompType, setSelectedCompType] = useState("");
        const [isAdminUser, setIsAdminUser] = useState(false);
        
  const labels = [
    translate("Apr"),
    translate("May"),
    translate("Jun"),
    translate("Jul"),
    translate("Aug"),
    translate("Sep"),
    translate("Oct"),
    translate("Nov"),
    translate("Dec"),
];

  const dataPoints = [
    5000, 15000, 25000, 30000, 45000, 60000, 75000, 90000, 100000,
  ];

  useEffect(() => {
  if (!user) return;

  const checkAdmin = async () => {
    try {
      const res = await axios.post(
        `${API_BASE_URL}/getAdminlevelusers`,
        {
          userId: user.userId,
          desgName: user.desgName,
          deptId: user.deptId,
          ulbid: user.ulbId,
          userDesgId: user.designId
        }
      );

      if (res.data?.isAdminLevelUser) {
        setIsAdminUser(true);
      }

    } catch (err) {
      console.error(err);
    }
  };

  checkAdmin();
}, [user]);

const isClerk = user?.desgName?.toUpperCase() === "CLERK";


  // Use useEffect to get the token from localStorage and decode it
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        // Decode the token to get user details
        const decodedToken = jwtDecode (token);
        // Assuming the username is stored in 'USERNAME' in the token payload
        setUsername(decodedToken.in_UserId);
        console.log(decodedToken.in_UserId)
      } catch (error) {
        console.error("Error decoding token:", error);
      }
    }
  }, []);

  useEffect(() => {
   if (!ulbId) return;

 
  fetch(`${API_BASE_URL}/getComplaintStatusesULBID`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ulbid: ulbId}),
  })
    .then((res) => res.json())
    .then((response) => {

      const data = response.data;
  //  setTotalCount(  (data.WORK_ASSIGNED || 0) );
      // setClosedCount(data.CLOSE || 0);
      // setAssignedCount(data.WORK_ASSIGNED || 0);
      // setPendingAssignCount(data.PENDING_FOR_ASSIGN || 0);

    })
      .catch((error) => {
        console.error("Failed to fetch complaint counts:", error);
      });
  }, [ulbId]);
  
   useEffect(() => {
    if (!ulbId || !deptId || !desgId) return;
  
    const fetchData = async () => {
      try {
        const deptConfigList =
  depts && !isNaN(Number(depts)) ? [Number(depts)] : [];
        const url = `${API_BASE_URL}/getDepartmentComplaintStatus?OrgId=${ulbId}&UserDesgid=${desgId}&UserDepid=${deptId}&CRM_Department=${deptConfigList.join(",")}`;
  
        // console.log("बनलेली URL 👉", url);
  
        const response = await axios.get(url);
  
        console.log("API response card:", response.data);
  
       if (response.data.success) {

        const totalES = response.data.data.reduce(
          (sum, row) => sum + (Number(row.ES) || 0),
          0
        );
        const totalPending = response.data.data.reduce(
          (sum, row) => sum + (Number(row.PENDING) || 0), 0
        );

        const totalClosed = response.data.data.reduce(
          (sum, row) => sum + (Number(row.CLOSE1) || 0), 0
        );

          const work_assigned = response.data.data.reduce(
          (sum, row) => sum + (Number(row.WORK_ASSIGNED) || 0), 0
        )
        setEscalationCount(totalES);
        setPendingAssignCount(totalPending);
        setClosedCount(totalClosed);
        setAssignedCount(work_assigned);
        setTotalCount( totalPending + totalClosed + work_assigned);


      }

      } catch (error) {
        console.error("Network error:", error);
      }
    };
  
    fetchData();
  }, [ulbId, deptId, desgId]);
  
  // const finalTotal =
  // (totalCount || 0) +
  // (escalationCount || 0) + 
  // (pendingAssignCount || 0) + 
  // (closedCount || 0); 

  useEffect(() => {
  if (!ulbId || !user?.userId || !desgId) return;

  const fetchPending = async () => {
    try {
      const res = await axios.post(
        `${API_BASE_URL}/getPendingDeptAnalysis`,
        {
          ulbid: ulbId,
          userId: user.userId,
          desgId: desgId
        }
      );

      if (res.data?.data?.length > 0) {
        setPendingData(res.data.data);
        setShowModal(true);   // 👈 modal open
      }
    } catch (err) {
      console.error(err);
    }
  };

  fetchPending();
}, [ulbId, user, desgId]);

const modalHeaders = ["Sr.No", "Department Name", "Complaints Pending"];

const modalKeyMapping = {
  "Sr.No": "SRNO",
  "Department Name": "DEPTNAME",
  "Complaints Pending": "PENDING"
};


const totalRow = {
  SRNO: "",
  DEPTNAME: "Total",
  PENDING: pendingData.reduce((sum, r) => sum + (r.PENDING || 0), 0)
};

const modalData = [
  ...pendingData.map((row) => ({
    ...row,
    PENDING: (
      <span
        style={{ color: "blue", cursor: "pointer", textDecoration: "underline" }}
        onClick={() => handlePendingClick(row)}
      >
        {row.PENDING}
      </span>
    )
  })),
  {
    ...totalRow,
    PENDING: (
      <span
        style={{
          color: "blue",
          cursor: "pointer",
          textDecoration: "underline",
          fontWeight: "bold"
        }}
        onClick={() => handlePendingClick({ isTotal: true })}
      >
        {totalRow.PENDING}
      </span>
    )
  }
];

const secondHeaders = ["Sr.No", "Complaint Type", "Complaints Pending"];

const secondKeyMapping = {
  "Sr.No": "ROWNUM",
  "Complaint Type": "COMPLNTTYP_TYPE",
  "Complaints Pending": "PENDING"
};

const secondTotalRow = {
  ROWNUM: "",
  COMPLNTTYP_TYPE: "Total",
  PENDING: secondData.reduce((sum, r) => sum + (r.PENDING || 0), 0),
  isTotal: true 
};

const secondModalData = [
  ...secondData.map((row) => ({
    ...row,
    PENDING: (
      <span
        style={{
          color: "blue",
          cursor: "pointer",
          textDecoration: "underline"
        }}
        onClick={() => handleThirdModal(row)}
      >
        {row.PENDING}
      </span>
    )
  })),

  {
    ...secondTotalRow,
    PENDING: (
      <span
        style={{
          color: "blue",
          cursor: "pointer",
          textDecoration: "underline",
          fontWeight: "bold"
        }}
        onClick={() => handleThirdModal({ isTotal: true })}
      >
        {secondTotalRow.PENDING}
      </span>
    )
  }
];

const allDeptIds = pendingData.map((item) => item.DEPTID);
const handlePendingClick = async (row) => {
  try {
    let payload = {
      ulbid: ulbId,
      desgId: desgId
    };

    if (!row.isTotal) {
      // 🔹 single dept
      payload.deptId = row.DEPTID;
    } else {
      // 🔹 total → all deptIds
      const allDeptIds = pendingData.map((item) => item.DEPTID);

      payload.deptId = allDeptIds;  
      // OR 👇 if API expects string
      // payload.deptId = allDeptIds.join(",");
    }

    const res = await axios.post(
      `${API_BASE_URL}/getSecondModalData`,
      payload
    );

    setSecondData(res.data.data || []);

    setSelectedDept(
      row.isTotal ? "All Departments" : row.DEPTNAME
    );

    setShowModal(false);
    setShowSecondModal(true);

  } catch (err) {
    console.error(err);
  }
};

const handleThirdModal = async (row) => {
  try {
    let payload = {
      ulbid: ulbId
    };

    if (!row.isTotal) {
      payload.deptId = row.DEPTID;
      payload.compId = row.NUM_COMPLNTTYP_ID;
    } else {
      const allDeptIds = secondData.map((r) => r.DEPTID);
      const allCompIds = secondData.map((r) => r.NUM_COMPLNTTYP_ID);

      payload.deptId = allDeptIds;
      payload.compId = allCompIds;
    }

    const res = await axios.post(
      `${API_BASE_URL}/getThirdModalData`,
      payload
    );

    setThirdData(res.data.data || []);

    setSelectedCompType(
      row.isTotal ? "All Complaint Types" : row.COMPLNTTYP_TYPE
    );

    setShowSecondModal(false);
    setShowThirdModal(true);

  } catch (err) {
    console.error(err);
  }
};

const formattedThirdData = thirdData.map((item, index) => ({
  SRNO: index + 1,
  ...item
}));

const thirdHeaders = [
  "Sr.No",
  "Complaint No",
  "Customer Name",
  "Date",
  "Time",
  "Complaint",
  "Days"
];

const thirdKeyMapping = {
  "Sr.No": "SRNO",
  "Complaint No": "CMPNO",
  "Customer Name": "CUSTNM",
  "Date": "REGDT",
  "Time": "COMPLTIME",
  "Complaint": "COMPDESC",
  "Days": "DATEDIFF"
};

  return (
    <>
     {showModal && isAdminUser && !isClerk && (
  <div className="modal-overlay">
    <div className="modal-box">

      {/* Header */}
      <div className="modal-header">
        <h4 style={{ textAlign: "center", width: "100%" }}>Escalated Complaints Summary</h4>
        <span onClick={() => setShowModal(false)} style={{ cursor: "pointer" }}>✖</span>
      </div>

  <div style={{ display: "flex", justifyContent: "center" }}>
  <div style={{ width: "90%", maxWidth: "750px" }}>
    <Table
      headers={modalHeaders}
      data={modalData}
      keyMapping={modalKeyMapping}
    />
  </div>
</div>
    </div>
  </div>
)}
{showSecondModal && (
  <div className="modal-overlay">
    <div className="modal-box">

      {/* Header */}
    <div
  style={{
    display: "grid",
    gridTemplateColumns: "auto 1fr auto",
    alignItems: "center"
  }}
>
  {/* 🔹 Left Back Icon */}
  <FaArrowCircleLeft
    onClick={() => {
      setShowSecondModal(false);
      setShowModal(true);
    }}
    style={{
      cursor: "pointer",
      fontSize: "22px",
      color: "#4a86b8"
    }}
  />

  {/* 🔹 Center Title */}
  <div style={{ textAlign: "center" }}>
    <h4 style={{ margin: 0 }}>
      Complaint Type Wise Details
    </h4>

    <div style={{ marginTop: "4px" }}>
      {selectedDept}
    </div>
  </div>

  {/* 🔹 Right Close */}
  <span
    onClick={() => setShowSecondModal(false)}
    style={{ cursor: "pointer" }}
  >
    ✖
  </span>
</div>

      {/* Table */}
      <div style={{ display: "flex", justifyContent: "center" }}>
        <div style={{ width: "90%", maxWidth: "750px" }}>
          <Table
            headers={secondHeaders}
            data={secondModalData}
            keyMapping={secondKeyMapping}
          />
        </div>
      </div>

    </div>
  </div>
)}
{showThirdModal && (
  <div className="modal-overlay">
    <div className="modal-box"  style={{ width: "95%", maxWidth: "900px" }}>

        {/* Header */}
    <div
  style={{
    display: "grid",
    gridTemplateColumns: "auto 1fr auto",
    alignItems: "center"
  }}
>
          <FaArrowCircleLeft
  onClick={() => {
            setShowThirdModal(false);
            setShowSecondModal(true); }}
         style={{
    cursor: "pointer",
    fontSize: "22px",
    color: "#4a86b8"
  }}
/>

          <div style={{ textAlign: "center" }}>
            <h4 style={{ margin: 0 }}>Complaint Details</h4>
            <div style={{ marginTop: "4px" }}>{selectedDept} - {selectedCompType}</div>
        </div>

        <span onClick={() => setShowThirdModal(false)} style={{ cursor: "pointer" }}>
          ✖
        </span>
        </div>

      {/* Table */}
      <div style={{ display: "flex", justifyContent: "center" }}>
        <div style={{ width: "95%", maxWidth: "900px" }}>
          <Table
            headers={thirdHeaders}
            data={formattedThirdData}
            keyMapping={thirdKeyMapping}
          />
        </div>
      </div>
    </div>
    </div>
)}
    <div>
      <Header />
      <Navbar />
      <div className="dashboard-container">
        <Card
          icon={<FaUsers style={{ color: "blue" }} />}
          title={translate("Total")}
          value={totalCount}
        />
        <Card
          icon={<FaUsers />}
          // title={translate("approved")}
          // value={approvedCount}
          title={translate("Work Assigned")}
          value={assignedCount}
          color="green"
          isHighlighted={false}
          cardType="card-type-2"
        />
        <Card
          icon={<FaUsers />}
          // title={translate("rejected")}
          // value="100"
          title={translate("Closed")}
  value={closedCount}
          color="red"
          isHighlighted={false}
          cardType="card-type-3"
        />
        <Card
          icon={<FaUsers />}
          // title={translate("Pending")}
          // value="156"
          title={translate("Pending For Assign")}
          value={pendingAssignCount}
          color="orange"
          isHighlighted={false}
          cardType="card-type-4"
        />
          <Card
          icon={<FaUsers />}
          // title={translate("Pending")}
          // value="156"
          title={translate("Escalation")}
          value={escalationCount}
          color="#FF6384"
          isHighlighted={false}
          cardType="card-type-4"
        />
      </div>

        <div className="app-container">
     
        <div className="card-linechart-container">
          <CardComponent />
            <PieChartCard />
        </div>
      </div>
    </div>
    </>
  );
};

export default DashBoard;



// import React, { useMemo, useState, useEffect, useCallback } from "react";
// import Header from "../../../HOC/Header/Header";
// import Navbar from "../../../HOC/Navbar/Navbar";
// import Table from "../../../Components/Table/Table";
// import { Button, Form, Row, Col, Card } from "react-bootstrap";
// import { RefreshCw, Download, Users, CheckCircle, Clock } from "lucide-react";
// import { Calendar, BarChart3, PieChart as PieIcon } from "lucide-react";
// import {
//   LineChart,
//   Line,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   Legend,
//   AreaChart,
//   Area,
//   ResponsiveContainer,
//   PieChart,
//   Pie,
//   Cell,
//   BarChart,
//   Bar,
// } from "recharts";
// import { jwtDecode } from "jwt-decode"; // Import jwt-decode
// import "./DashBoard.css";
// import { useLanguage } from "../../../Context/LanguageProvider";
// import apiService from "../../../../apiService";
// import { useAuth } from "../../../Context/AuthContext";
// import "bootstrap/dist/css/bootstrap.min.css";


// const CHANNEL_COLORS = ["#ef4444", "#16a34a", "#8b5cf6", "#f59e0b", "#2563eb"];
// const STATUS_COLORS = ["#8b5cf6", "#2563eb", "#f59e0b", "#16a34a"];
// const CATEGORY_COLORS = [
//   "#2563eb",
//   "#ef4444",
//   "#16a34a",
//   "#f59e0b",
//   "#8b5cf6",
//   "#06b6d4",
// ];
// const k = (n) => (n > 999 ? (n / 1000).toFixed(1) + "k" : String(n));
// const percent = (n) => `${Math.round(n * 100)}%`;


// const DashBoard = () => {
//   const [username, setUsername] = useState(""); // State to store the username
//    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
//       const { translate } = useLanguage();
//     const { user } = useAuth();
//      const ulbId = user?.ulbId;
//      const [q, setQ] = useState("");
//      const [cat, setCat] = useState("");
//      const [prio, setPrio] = useState("");
//      const [stat, setStat] = useState("");
//      const [channel, setChannel] = useState("");
//      const [currentPage, setCurrentPage] = useState(1);
//      const [rowsPerPage] = useState(5);
//      const [period, setPeriod] = useState("All");
   
//      const [kpis, setKpis] = useState({});
//      const [monthlyChartData, setMonthlyChartData] = useState([]);
//      const [statusChartData, setStatusChartData] = useState([]);
//      const [categoryChartData, setCategoryChartData] = useState([]);
//      const [csatChartData, setCsatChartData] = useState([]);
//      const [agentTableData, setAgentTableData] = useState([]);
//      const [priorityAgingData, setPriorityAgingData] = useState([]);
//      const [channelMixData, setChannelMixData] = useState([]);
   
//      const paginatedAgentData = agentTableData.slice(
//        (currentPage - 1) * rowsPerPage,
//        currentPage * rowsPerPage
//      );
//      const totalPages = Math.ceil(agentTableData.length / rowsPerPage);
   
//      const getDatesForPeriod = (period) => {
//        const endDate = new Date();
//        let startDate = new Date();
   
//        switch (period) {
//          case "3m":
//            startDate.setMonth(endDate.getMonth() - 3);
//            break;
//          case "6m":
//            startDate.setMonth(endDate.getMonth() - 6);
//            break;
//          case "12m":
//            startDate.setFullYear(endDate.getFullYear() - 1);
//            break;
//          case "All":
//            startDate.setFullYear(endDate.getFullYear() - 10);
//            break;
//          default:
//            startDate.setFullYear(endDate.getFullYear() - 1);
//        }
   
//        const format = (d) => d.toISOString().split("T")[0];
//        return { startDate: format(startDate), endDate: format(endDate) };
//      };
   
//      const fetchAllData = useCallback(async () => {
//        try {
//          const { startDate, endDate } = getDatesForPeriod(period);
   
//          const payload = { ulbid: ulbId, startDate, endDate };
   
//          const categoryRes = await apiService.post(
//            "getComplaintDetailsByUlb",
//            payload
//          );
//          if (categoryRes.data.success) {
//            const deptCount = {};
//            categoryRes.data.data.forEach((item) => {
//              const dept = item.DEPTNM;
//              deptCount[dept] = (deptCount[dept] || 0) + 1;
//            });
   
//            const categoryData = Object.entries(deptCount).map(
//              ([name, tickets]) => ({
//                name,
//                tickets,
//              })
//            );
//            setCategoryChartData(categoryData);
//          }
   
//          const csatRes = await apiService.post("GetMonthlyCSAT", payload);
//          if (csatRes.data.success) {
//            setCsatChartData(
//              csatRes.data.data.map((item) => ({
//                month: item.MONTH,
//                csat: item.CSAT,
//                reopened: item.WORK_ASSIGNED,
//              }))
//            );
//          }
   
//          const kpiRes = await apiService.post("GetResolutionSummary", payload);
//          if (kpiRes.data.success) {
//            const data = kpiRes.data.data;
//            setKpis({
//              total: Number(data.TOTAL_COMPLNT) || 0,
//              resolved: Number(data.RESOLVED) || 0,
//              avgResolutionTime: Number(data.AVG_RESOLUTION_TIME_HRS) || 0,
//              avgCsat: Number(data.AVG_CSAT) || 0,
//              fcr:
//                Number(data.HANDLED) > 0
//                  ? (Number(data.CLOSE_) || 0) / Number(data.HANDLED)
//                  : 0,
//            });
//          }
   
//          const monthlyRes = await apiService.post("GetMonthlyResolved", payload);
//          if (monthlyRes.data.success) {
//            setMonthlyChartData(
//              monthlyRes.data.data.map((item) => ({
//                month: item.MONTH,
//                total: item.TOTAL_COMPLNT,
//                resolved: item.RESOLVED,
//              }))
//            );
//          }
   
//          const statusRes = await apiService.post("GetComplaintStatuses", payload);
//          if (statusRes.data.success) {
//            setStatusChartData(
//              Object.entries(statusRes.data.data).map(([key, value]) => ({
//                name: key,
//                value,
//              }))
//            );
//          }
   
//          const channelRes = await apiService.post("GetComplaintSources", payload);
//          if (channelRes.data.success) {
//            setChannelMixData(
//              Object.entries(channelRes.data.data)
//                .filter(([key]) => key !== "TOTAL")
//                .map(([key, value]) => ({
//                  name: key,
//                  value,
//                }))
//            );
//          }
   
//          const agentRes = await apiService.post("GetAgentPerformance", payload);
//          if (agentRes.data.success) {
//            setAgentTableData(
//              agentRes.data.data.map((item) => ({
//                agent: item.USERNAME || "NA",
//                handled: item.HANDLED || 0,
//                avgResolution: item.AVG_RESOLUTION_TIME_HRS || 0,
//                fcr:
//                  item.CLOSE_ && item.HANDLED > 0 ? item.CLOSE_ / item.HANDLED : 0,
//                csat: item.CSAT || 0,
//                sla: item.SLA ? item.SLA : null,
//              }))
//            );
//          }
   
//          const agingRes = await apiService.post("GetComplaintAging", payload);
//          if (agingRes.data.success) {
//            setPriorityAgingData(
//              agingRes.data.data
//                .filter((item) => item.AGING_BUCKET)
//                .map((item) => ({
//                  AGING_BUCKET: item.AGING_BUCKET,
//                  TOTAL_COMPLAINTS: item.TOTAL_COMPLAINTS,
//                }))
//            );
//          }
//        } catch (error) {
//          console.error("Error fetching dashboard data:", error);
//        }
//      }, [period, ulbId]);
   
//      // Effect now depends on memoized fetchAllData
//      useEffect(() => {
//        fetchAllData();
//      }, [fetchAllData]);
   
//      const filteredMonthly = useMemo(() => {
//        if (!monthlyChartData || monthlyChartData.length === 0) return [];
//        const totalMonths = monthlyChartData.length;
//        let startIndex = 0;
//        if (period === "6m" && totalMonths > 6) startIndex = totalMonths - 6;
//        else if (period === "3m" && totalMonths > 3) startIndex = totalMonths - 3;
//        return monthlyChartData.slice(startIndex);
//      }, [period, monthlyChartData]);
   
//      const statusDistribution = statusChartData;
//      const categoryBreakdown = categoryChartData;
   
//      const exportCSV = () => {
//        const rows = [
//          ["month", "total", "resolved", "csat", "reopened"], // Removed 'slaBreaches' as it's not present in data/logic
//          ...filteredMonthly.map((m) => [
//            m.month,
//            m.total,
//            m.resolved,
//            m.csat || "NA", // Added fallback for csat
//            m.reopened || "NA", // Added fallback for reopened
//          ]),
//        ];
//        const csv = rows.map((r) => r.join(",")).join("\n");
//        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
//        const url = URL.createObjectURL(blob);
//        const a = document.createElement("a");
//        a.href = url;
//        a.download = "complaint_metrics.csv";
//        a.click();
//        URL.revokeObjectURL(url);
//      };
//   // Use useEffect to get the token from localStorage and decode it
//   useEffect(() => {
//     const token = localStorage.getItem("token");
//     if (token) {
//       try {
//         // Decode the token to get user details
//         const decodedToken = jwtDecode (token);
//         // Assuming the username is stored in 'USERNAME' in the token payload
//         setUsername(decodedToken.in_UserId);
//         console.log(decodedToken.in_UserId)
//       } catch (error) {
//         console.error("Error decoding token:", error);
//       }
//     }
//   }, []);


  
//   return (
//     <div>
//       <Header />
//       <Navbar />
//       <div className="container-fluid p-4">
//            {/* Header (Responsive) */}
//            <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 p-3 rounded">
//              <div className="mb-3 mb-md-0">
//                <h1 className="h3 fw-bold mb-1">Complaint Analysis Dashboard</h1>
//              </div>
//              <div className="d-flex gap-2 flex-wrap">
//                {/* Use flex-wrap to stack buttons if screen is too narrow */}
//                <Button
//                  variant="light"
//                  className="border text-muted d-flex align-items-center shadow-sm rounded"
//                  onClick={() => window.location.reload()}
//                >
//                  <RefreshCw size={16} className="me-1" /> Refresh
//                </Button>
//                <Button
//                  variant="dark"
//                  className="border text-white d-flex align-items-center shadow-sm rounded"
//                  onClick={exportCSV}
//                >
//                  <Download size={16} className="me-1" /> Export CSV
//                </Button>
//              </div>
//            </div>
     
//            {/* Filters (Responsive) */}
//            <Form className="mb-4 p-3 shadow-sm rounded bg-white">
//              <Row className="g-2 mb-2">
//                {/* Ensure period buttons stack on smaller screens but align on larger ones */}
//                <Col xs={12} className="d-flex flex-wrap align-items-center">
//                  <span
//                    className="d-flex align-items-center gap-1 px-2 py-1 fw-semibold small mb-2 me-2" // Added mb-2 and me-2 for wrapping
//                    style={{
//                      backgroundColor: "#f0f0f0",
//                      border: "1px solid #d1d5db",
//                      borderRadius: "6px",
//                    }}
//                  >
//                    <Calendar size={16} className="text-muted" /> Period
//                  </span>
//                  {["3m", "6m", "12m", "All"].map((p) => (
//                    <Button
//                      key={p}
//                      variant={period === p ? "primary" : "outline-secondary"}
//                      onClick={() => setPeriod(p)}
//                      size="sm"
//                      className="ms-md-2 ms-0 mb-2 me-2 shadow-sm rounded px-3" // Added ms-md-2 for desktop spacing, me-2/mb-2 for mobile
//                    >
//                      {p.toUpperCase()}
//                    </Button>
//                  ))}
//                </Col>
//              </Row>
//            </Form>
     
//            {/* KPI Cards (Responsive: Stack on small screens, 3 per row on medium/large) */}
//            <Row className="mb-4 text-center g-3">
//              <Col xs={12} sm={6} md={4}>
//                <Card className="shadow-sm custom-card">
//                  <Card.Body className="py-2">
//                    <div className="d-flex align-items-center">
//                      <div
//                        className="bg-primary text-white rounded-circle d-flex justify-content-center align-items-center me-3 flex-shrink-0"
//                        style={{ width: 35, height: 35 }}
//                      >
//                        <Users size={20} />
//                      </div>
//                      <div className="text-start">
//                        <div className="text-muted small">Total Complaints</div>
//                        <h4 className="fw-bold mb-0">{k(kpis.total)}</h4>
//                        <small className="text-muted">Current Period</small>
//                      </div>
//                    </div>
//                  </Card.Body>
//                </Card>
//              </Col>
//              <Col xs={12} sm={6} md={4}>
//                <Card className="shadow-sm custom-card">
//                  <Card.Body className="py-2">
//                    <div className="d-flex align-items-center">
//                      <div
//                        className="bg-success text-white rounded-circle d-flex justify-content-center align-items-center me-3 flex-shrink-0"
//                        style={{ width: 35, height: 35 }}
//                      >
//                        <CheckCircle size={20} />
//                      </div>
//                      <div className="text-start">
//                        <div className="text-muted small">Resolved</div>
//                        <h4 className="fw-bold mb-0">{k(kpis.resolved)}</h4>
//                        <small className="text-muted">
//                          First Contact Resolutions: {percent(kpis.fcr)}
//                        </small>
//                      </div>
//                    </div>
//                  </Card.Body>
//                </Card>
//              </Col>
//              <Col xs={12} sm={6} md={4}>
//                <Card className="shadow-sm custom-card">
//                  <Card.Body className="py-2">
//                    <div className="d-flex align-items-center">
//                      <div
//                        className="bg-warning text-white rounded-circle d-flex justify-content-center align-items-center me-3 flex-shrink-0"
//                        style={{ width: 35, height: 35 }}
//                      >
//                        <Clock size={20} />
//                      </div>
//                      <div className="text-start">
//                        <div className="text-muted small">Avg Resolution Time</div>
//                        <h4 className="fw-bold mb-0">
//                          {kpis.avgResolutionTime
//                            ? kpis.avgResolutionTime.toFixed(2)
//                            : "NA"}{" "}
//                          hrs
//                        </h4>
//                        <small className="text-muted">
//                          Customer Satisfaction:{" "}
//                          {kpis.avgCsat ? kpis.avgCsat.toFixed(2) : "NA"}/5
//                        </small>
//                      </div>
//                    </div>
//                  </Card.Body>
//                </Card>
//              </Col>
//            </Row>
     
//            {/* Charts - Row 1 (Responsive: Stack on small screens, 3 per row on medium/large) */}
//            <Row className="mb-4 g-3">
//              <Col xs={12} md={6} lg={4}>
//                <Card className="h-100 shadow-sm">
//                  <Card.Body>
//                    <Card.Title className="h6 fw-bold mb-2">
//                      <BarChart3 size={14} /> Complaint Volume Trend
//                    </Card.Title>
//                    <ResponsiveContainer width="100%" height={250}>
//                      <AreaChart data={filteredMonthly}>
//                        <CartesianGrid strokeDasharray="3 3" />
//                        <XAxis dataKey="month" />
//                        <YAxis />
//                        <Tooltip />
//                        <Legend />
//                        <Area
//                          type="monotone"
//                          dataKey="total"
//                          stackId="1"
//                          stroke="#2563eb"
//                          fill="#3b82f6"
//                          name="Total"
//                        />
//                        <Area
//                          type="monotone"
//                          dataKey="resolved"
//                          stackId="1"
//                          stroke="#16a34a"
//                          fill="#22c55e"
//                          name="Resolved"
//                        />
//                      </AreaChart>
//                    </ResponsiveContainer>
//                  </Card.Body>
//                </Card>
//              </Col>
     
//              <Col xs={12} md={6} lg={4}>
//                <Card className="h-100 shadow-sm">
//                  <Card.Body>
//                    <Card.Title className="h6 fw-bold mb-2">
//                      <PieIcon size={14} /> Status Distribution
//                    </Card.Title>
     
//                    {/* Pie Chart */}
//                    <div style={{ width: "100%", height: 250 }}>
//                      <ResponsiveContainer width="100%" height="100%">
//                        <PieChart>
//                          <Pie
//                            data={statusDistribution}
//                            dataKey="value"
//                            nameKey="name"
//                            innerRadius={60}
//                            outerRadius={90}
//                            paddingAngle={5}
//                          >
//                            {statusDistribution.map((entry, index) => (
//                              <Cell
//                                key={`cell-${index}`}
//                                fill={STATUS_COLORS[index % STATUS_COLORS.length]}
//                              />
//                            ))}
//                          </Pie>
//                          <Tooltip formatter={(value, name) => [`${value}`, name]} />
//                        </PieChart>
//                      </ResponsiveContainer>
//                    </div>
     
//                    {/* Compact horizontal labels */}
//                    <div
//                      className="d-flex flex-wrap gap-2 justify-content-center mt-2"
//                      style={{ fontSize: "0.85rem" }}
//                    >
//                      {statusDistribution.map((entry, index) => {
//                        const total = statusDistribution.reduce(
//                          (sum, item) => sum + item.value,
//                          0
//                        );
//                        const pct =
//                          total === 0 ? 0 : ((entry.value / total) * 100).toFixed(0);
//                        return (
//                          <div
//                            key={index}
//                            className="d-flex align-items-center gap-1"
//                          >
//                            <span
//                              style={{
//                                width: "10px",
//                                height: "10px",
//                                backgroundColor:
//                                  STATUS_COLORS[index % STATUS_COLORS.length],
//                                display: "inline-block",
//                                borderRadius: "50%",
//                              }}
//                            ></span>
//                            <span>
//                              {entry.name}: {pct}%
//                            </span>
//                          </div>
//                        );
//                      })}
//                    </div>
//                  </Card.Body>
//                </Card>
//              </Col>
     
//              <Col xs={12} md={6} lg={4}>
//                <Card className="h-100 shadow-sm">
//                  <Card.Body>
//                    <Card.Title className="h6 fw-bold mb-2">
//                      <BarChart3 size={14} /> Category Breakdown
//                    </Card.Title>
//                    <ResponsiveContainer width="100%" height={250}>
//                      <BarChart data={categoryBreakdown}>
//                        <CartesianGrid strokeDasharray="3 3" />
//                        <XAxis dataKey="name" />
//                        <YAxis />
//                        <Tooltip />
//                        <Legend />
//                        <Bar dataKey="tickets" name="Tickets">
//                          {categoryBreakdown.map((entry, index) => (
//                            <Cell
//                              key={`cell-${index}`}
//                              fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]}
//                            />
//                          ))}
//                        </Bar>
//                      </BarChart>
//                    </ResponsiveContainer>
//                  </Card.Body>
//                </Card>
//              </Col>
//            </Row>
     
//            {/* Charts - Row 2 (Responsive: Stack on small screens, 3 per row on medium/large) */}
//            <Row className="mb-4 g-3">
//              <Col xs={12} md={6} lg={4}>
//                <Card className="h-100 shadow-sm">
//                  <Card.Body>
//                    <Card.Title className="h6 fw-bold mb-2">
//                      <BarChart3 size={14} /> Aging
//                    </Card.Title>
//                    <ResponsiveContainer width="100%" height={250}>
//                      <BarChart data={priorityAgingData}>
//                        <CartesianGrid strokeDasharray="3 3" />
//                        {/* Rotated XAxis ticks for better mobile readability */}
//                        <XAxis
//                          dataKey="AGING_BUCKET"
//                          angle={-15}
//                          textAnchor="end"
//                          height={50}
//                        />
//                        <YAxis />
//                        <Tooltip />
//                        <Legend />
//                        <Bar
//                          dataKey="TOTAL_COMPLAINTS"
//                          fill="#2563eb"
//                          name="Total Complaints"
//                        />
//                      </BarChart>
//                    </ResponsiveContainer>
//                  </Card.Body>
//                </Card>
//              </Col>
     
//              <Col xs={12} md={6} lg={4}>
//                <Card className="h-100 shadow-sm">
//                  <Card.Body>
//                    <Card.Title className="h6 fw-bold mb-2">
//                      <PieIcon size={14} /> Channel Mix
//                    </Card.Title>
     
//                    {/* Pie Chart */}
//                    <div style={{ width: "100%", height: 250 }}>
//                      <ResponsiveContainer width="100%" height="100%">
//                        <PieChart>
//                          <Pie
//                            data={channelMixData}
//                            dataKey="value"
//                            nameKey="name"
//                            outerRadius={80}
//                            innerRadius={50}
//                            paddingAngle={5}
//                          >
//                            {channelMixData.map((entry, index) => (
//                              <Cell
//                                key={`cell-${index}`}
//                                fill={CHANNEL_COLORS[index % CHANNEL_COLORS.length]}
//                              />
//                            ))}
//                          </Pie>
//                          <Tooltip formatter={(value, name) => [`${value}`, name]} />
//                        </PieChart>
//                      </ResponsiveContainer>
//                    </div>
     
//                    {/* Compact horizontal labels */}
//                    <div
//                      className="d-flex flex-wrap gap-2 justify-content-center mt-2"
//                      style={{ fontSize: "0.85rem" }}
//                    >
//                      {channelMixData.map((entry, index) => {
//                        const total = channelMixData.reduce(
//                          (sum, item) => sum + item.value,
//                          0
//                        );
//                        const pct =
//                          total === 0 ? 0 : ((entry.value / total) * 100).toFixed(0);
//                        return (
//                          <div
//                            key={index}
//                            className="d-flex align-items-center gap-1"
//                          >
//                            <span
//                              style={{
//                                width: "10px",
//                                height: "10px",
//                                backgroundColor:
//                                  CHANNEL_COLORS[index % CHANNEL_COLORS.length],
//                                display: "inline-block",
//                                borderRadius: "50%",
//                              }}
//                            ></span>
//                            <span>
//                              {entry.name}: {pct}%
//                            </span>
//                          </div>
//                        );
//                      })}
//                    </div>
//                  </Card.Body>
//                </Card>
//              </Col>
     
//              <Col xs={12} md={6} lg={4}>
//        <Card className="h-100 shadow-sm">
//          <Card.Body>
//            <Card.Title className="h6 fw-bold mb-2">
//              <BarChart3 size={14} /> Customer Satisfaction & Reopen Rate
//            </Card.Title>
     
//            <div style={{ width: "100%", height: 250 }}>
//              <ResponsiveContainer width="100%" height="100%">
//                <LineChart data={csatChartData}>
//                  <CartesianGrid strokeDasharray="3 3" />
//                  <XAxis dataKey="month" />
//                  <YAxis
//                    yAxisId="left"
//                    domain={[0, 5]}
//                    label={{
//                      value: "CSAT (1-5)",
//                      angle: -90,
//                      position: "insideLeft",
//                      style: { fontSize: "10px" },
//                    }}
//                  />
//                  <YAxis
//                    yAxisId="right"
//                    orientation="right"
//                    domain={[0, 100]}
//                    label={{
//                      value: "Reopened Tickets",
//                      angle: 90,
//                      position: "insideRight",
//                      style: { fontSize: "10px" },
//                    }}
//                  />
//                  <Tooltip />
//                  <Line
//                    yAxisId="left"
//                    type="monotone"
//                    dataKey="csat"
//                    stroke="#8b5cf6"
//                    activeDot={{ r: 8 }}
//                    name="Customer Satisfaction"
//                  />
//                  <Line
//                    yAxisId="right"
//                    type="monotone"
//                    dataKey="reopened"
//                    stroke="#2563eb"
//                    name="Reopened"
//                  />
//                </LineChart>
//              </ResponsiveContainer>
//            </div>
     
//            {/* Compact horizontal legend below the chart */}
//            <div className="d-flex justify-content-center gap-3 mt-2" style={{ fontSize: "0.85rem" }}>
//              <div className="d-flex align-items-center gap-1">
//                <span
//                  style={{
//                    width: "10px",
//                    height: "10px",
//                    backgroundColor: "#8b5cf6",
//                    display: "inline-block",
//                    borderRadius: "50%",
//                  }}
//                ></span>
//                <span>Customer Satisfaction</span>
//              </div>
//              <div className="d-flex align-items-center gap-1">
//                <span
//                  style={{
//                    width: "10px",
//                    height: "10px",
//                    backgroundColor: "#2563eb",
//                    display: "inline-block",
//                    borderRadius: "50%",
//                  }}
//                ></span>
//                <span>Reopened</span>
//              </div>
//            </div>
//          </Card.Body>
//        </Card>
//      </Col>
     
//            </Row>
     
//            {/* Agent Performance (Responsive) */}
//            <Row className="g-3">
//              {/* Changed md={12} to xs={12} */}
//              <Col xs={12}>
//                <Card className="h-100 shadow-sm">
//                  <Card.Body>
//                    <Card.Title className="h6 fw-bold">
//                      Employee Performance
//                    </Card.Title>
//                    {/* Table wrapper for horizontal scrolling on small screens */}
//                    <div className="table-responsive">
//                      <Table
//                        headers={[
//                          "Employee",
//                          "Handled",
//                          "Avg Resolution (hrs)",
//                          "First Contact Resolutions",
//                          "Customer Satisfaction",
//                        ]}
//                        data={paginatedAgentData}
//                        keyMapping={{
//                          Employee: "agent",
//                          Handled: "handled",
//                          "Avg Resolution (hrs)": "avgResolution",
//                          "First Contact Resolutions": "fcr",
//                          "Customer Satisfaction": "csat",
//                        }}
//                        noDataMessage="No agent performance data"
//                        showCheckboxInHeader={false}
//                      />
//                    </div>
     
//                    {/* Pagination controls (Responsive) */}
//                    <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center mt-2">
//                      <div className="mb-2 mb-sm-0">
//                        Page {currentPage} of {totalPages}
//                      </div>
//                      <div className="d-flex gap-1">
//                        <button
//                          className="btn btn-sm btn-outline-secondary"
//                          disabled={currentPage === 1}
//                          onClick={() => setCurrentPage((prev) => prev - 1)}
//                        >
//                          Previous
//                        </button>
//                        <button
//                          className="btn btn-sm btn-outline-secondary"
//                          disabled={currentPage === totalPages || totalPages === 0}
//                          onClick={() => setCurrentPage((prev) => prev + 1)}
//                        >
//                          Next
//                        </button>
//                      </div>
//                    </div>
//                  </Card.Body>
//                </Card>
//              </Col>
//            </Row>
//          </div>
//     </div>
//   );
// };

// export default DashBoard;



