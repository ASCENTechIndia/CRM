import React, { useEffect, useState } from "react";
import Header from "../../../HOC/Header/Header";
import Navbar from "../../../HOC/Navbar/Navbar";
import CardComponentMMC from "../Middle Cards MMC/CardComponentMMC";
import PieChartCardMMC from "../Middle Cards MMC/PieChaRTCardMMC";
import BarChartCard from "../Last Cards/BarChartCard";
import DoughnutChartCard from "../Last Cards/DoughnutChartCard";
import SchemeOverviewCard from "../Last Cards/SchemeOverviewCard";
import LineChart from "../Middle Cards MMC/LineChartMMC";
import Card from "../Card/DashBoard_Card";
import { FaUsers } from "react-icons/fa";
import { jwtDecode } from "jwt-decode"; // Import jwt-decode
import "./DashBoard.css";
import { useLanguage } from "../../../Context/LanguageProvider";
import { useAuth } from "../../../Context/AuthContext";
import { useLoader } from "../../../Context/LoaderContext";
import axios from "axios";
import Table from "../../../Components/Table/Table";
import { FaArrowCircleLeft } from "react-icons/fa";

const DashBoardMMC = () => {
  const [username, setUsername] = useState(""); // State to store the username
   const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
   const {user}=useAuth();
   const { setLoading } = useLoader();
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

 setLoading(true);
  fetch(`${API_BASE_URL}/getComplaintStatusesULBID`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ulbid: ulbId }),
  })
    .then((res) => res.json())
    .then((response) => {

      const data = response.data;
   setTotalCount(  (data.WORK_ASSIGNED || 0) );
      setClosedCount(data.CLOSE || 0);
      setAssignedCount(data.WORK_ASSIGNED || 0);
      setPendingAssignCount(data.PENDING_FOR_ASSIGN || 0);

    })
      .catch((error) => {
        console.error("Failed to fetch complaint counts:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [ulbId]);
  
const fetchDataMMC = async (type) => {
  setLoading(true);
  try {
    const res = await axios.post(`${API_BASE_URL}/getComplaintStatusMMC`, {
      ulbid: user?.ulbId,
      userId: user?.userId,
      crmType: type,
    });

    setTableData(res.data.data || []);
    // console.log("Fetched Table Data:", res.data.data);
  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  if (!user?.ulbId || !user?.userId) return;

  fetchDataMMC(selectedType);
}, [user, selectedType]);

const handleChange = (e) => {
  const value = e.target.value;
  setSelectedType(value);
  fetchDataMMC(value);
};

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

const formattedThirdData = thirdData.map((item, index) => ({
  SRNO: index + 1,
  ...item
}));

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
    <div className="modal-box" style={{ width: "95%", maxWidth: "900px" }}>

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
 <div style={{ textAlign: "left", paddingLeft: "100px" }}>
  <label>
    <input
      type="radio"
      value="CRM"
      checked={selectedType === "CRM"}
      onChange={handleChange}
      style={{ marginRight: "6px" }}
    />
    Complaint
  </label>

  <label style={{ marginLeft: "15px" }}>
    <input
      type="radio"
      value="INFO"
      checked={selectedType === "INFO"}
      onChange={handleChange}
      style={{ marginRight: "6px" }}
    />
    Demand
  </label>
</div>
        <div className="app-container">
         
        <div className="card-linechart-container">
     
          <CardComponentMMC tableData={tableData} />
            <PieChartCardMMC tableData={tableData} />
        </div>
      </div>
    </div>
    </>
  );
};

export default DashBoardMMC;
