const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getPendingSummary(req, res) {
  let connection;
  try {
    const {
      orgId,
      levelId,
      deptIds,
      prabhagIds,
      fromDate,
      toDate
    } = req.body;

    connection = await getConnection();

    // 🔥 conditionally add prabhag filter
    let prabhagCondition = "";
    if (prabhagIds && prabhagIds !== "-1") {
      prabhagCondition = `AND num_complnt_prabhagid IN (${prabhagIds})`;
    }

     let deptCondition = "";
   if (deptIds && deptIds !== "null" && deptIds !== "-1") {
  deptCondition = `AND deptid IN (${deptIds})`;
}
    console.log("req",req.body)
    const query = `
      SELECT ROWNUM, a.* FROM (
        SELECT deptid, deptname, SUM(val_7) AS pending
        FROM (
          SELECT DISTINCT 
            a.deptid,
            deptname,
            dat_complnt_cmplregdate,
            TRUNC(SYSDATE) - TRUNC(dat_complnt_cmplregdate) AS datediff,
            CASE 
              WHEN TRUNC(SYSDATE) - TRUNC(dat_complnt_cmplregdate) > TO_NUMBER(var_complntcfg_days)
              THEN 1 ELSE 0
            END AS val_7
          FROM prop.vw_deptconfig a
          INNER JOIN aomcm_complaintmast_def 
            ON num_complnt_deptid = a.deptid 
            AND num_complaintmast_ulbid = :orgId
          INNER JOIN aomcm_complaintsubtype_def 
            ON num_complsubtype_compltypid = num_complnt_cmplttypeid
            AND num_complsubtype_id = num_complnt_cmplsubtypid
            AND num_complaintsubtype_ulbid = num_complaintmast_ulbid
          INNER JOIN aomcm_complaintypeconfig_det 
            ON num_complntcfg_levelid = :levelId
            AND num_complntcfg_complnttypeid = num_complnt_cmplttypeid
          WHERE num_complaintmast_ulbid = :orgId
            AND var_complnt_currentstatus <> 'CL'
            ${deptCondition}
            ${prabhagCondition}   -- ✅ dynamically added
            AND TRUNC(dat_complnt_cmplregdate) >= TO_DATE(:fromDate,'dd-MM-yyyy')
            AND TRUNC(dat_complnt_cmplregdate) <= TO_DATE(:toDate,'dd-MM-yyyy')
        )
        GROUP BY deptid, deptname
        ORDER BY deptname
      ) a
      WHERE pending > 0
      ORDER BY ROWNUM
    `;
// console.log("QUERY:", query);
    const result = await connection.execute(
      query,
      { orgId:Number(orgId), levelId:Number(levelId), fromDate, toDate },
      {  outFormat: oracledb.OUT_FORMAT_OBJECT}
    );

    res.json({ success: true, data: result.rows });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Error", error: err.message });
  } finally {
    if (connection) await connection.close();
  }
}

async function getComplaintDetailsByDept (req, res)  {
  let connection;
  try {
    const { orgId, deptId, complaintTypeId, prabhagIds, fromDate, toDate } = req.body;

    connection = await getConnection();
     let prabhagCondition = "";
    if (prabhagIds && prabhagIds !== "-1") {
      prabhagCondition = `AND num_complnt_prabhagid IN (${prabhagIds})`;
    }

    const query = `
      SELECT DISTINCT 
        cmpno,
        depid,
        custnm,
        TO_CHAR(regdt,'dd-MM-yyyy') regdt,
        TO_CHAR(regdt,'HH24:MI AM') compltime,
        compdesc,
        datediff,
        complnttyp_id
      FROM VW_complaint_summaryDetails comp
      INNER JOIN aomcm_complaintypeconfig_det 
        ON num_complntcfg_levelid = 1
        AND num_complntcfg_complnttypeid = complnttyp_id
      INNER JOIN aomcm_complaintmast_def 
        ON num_complnt_deptid = comp.depid 
        AND cmpno = var_complnt_cmplno
      WHERE comp.ulbid = :orgId
        AND depid = :deptId
        AND complnttyp_id = :complaintTypeId
         ${prabhagCondition} 
        AND TRUNC(dat_complnt_cmplregdate) BETWEEN 
            TO_DATE(:fromDate,'dd-MM-yyyy') AND TO_DATE(:toDate,'dd-MM-yyyy')
        AND TRUNC(SYSDATE) - TRUNC(regdt) > TO_NUMBER(var_complntcfg_days)
      ORDER BY datediff
    `;

    const result = await connection.execute(query, {
      orgId,
      deptId,
      complaintTypeId,
      fromDate,
      toDate
    }, { outFormat: oracledb.OUT_FORMAT_OBJECT });

    res.json({ success: true, data: result.rows });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (connection) await connection.close();
  }
};

async function getLevels (req, res)  {
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT var_level_level, num_level_id 
      FROM aomcm_level_mas
    `;

    const result = await connection.execute(query, [], {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });

  } catch (error) {
    console.error("Error fetching levels:", error);

    res.status(500).json({
      success: false,
      message: "Internal Server Error ❌",
      error: error.message,
    });

  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Error closing connection:", err);
      }
    }
  }
};

async function getPendingDetails (req, res) {
  let connection;

  try {
    const {
      orgId,
      levelId,
      deptIds,      // "7,8"
      prabhagIds,   // "-1" or "1,2"
      fromDate,
      toDate
    } = req.body;

    connection = await getConnection();

    
    let deptCondition = "";
    if (deptIds && deptIds !== "-1" && deptIds !== "null") {
      const deptArray = String(deptIds)
        .split(",")
        .map(id => Number(id.trim()))
        .join(",");

      deptCondition = `AND a.deptid IN (${deptArray})`;
    }

    // ✅ Prabhag Filter
    let prabhagCondition = "";
    if (prabhagIds && prabhagIds !== "-1") {
      const prabhagArray = String(prabhagIds)
        .split(",")
        .map(id => Number(id.trim()))
        .join(",");

      prabhagCondition = `AND num_complnt_prabhagid IN (${prabhagArray})`;
    }

    const query = `
      SELECT ROWNUM, a.* FROM (
        SELECT 
          deptid,
          deptname,
          num_complnttyp_id,
          complnttyp_type,
          SUM(val_7) AS pending
        FROM (
          SELECT DISTINCT 
            a.deptid,
            num_complnttyp_id,
            deptname,
            dat_complnt_cmplregdate,
            var_complnttyp_type AS complnttyp_type,
            TRUNC(SYSDATE) - TRUNC(dat_complnt_cmplregdate) AS datediff,
            CASE 
              WHEN TRUNC(SYSDATE) - TRUNC(dat_complnt_cmplregdate) > TO_NUMBER(var_complntcfg_days)
              THEN 1 ELSE 0
            END AS val_7
          FROM prop.vw_deptconfig a
          
          INNER JOIN aomcm_complaintmast_def 
            ON num_complnt_deptid = a.deptid 
            AND num_complaintmast_ulbid = :orgId
          
          INNER JOIN aomcm_complainttype_def 
            ON num_complnttyp_id = num_complnt_cmplttypeid
            AND num_complainttype_ulbid = num_complaintmast_ulbid
          
          INNER JOIN aomcm_complaintsubtype_def 
            ON num_complsubtype_compltypid = num_complnt_cmplttypeid
            AND num_complsubtype_id = num_complnt_cmplsubtypid
            AND num_complaintsubtype_ulbid = num_complaintmast_ulbid
          
          INNER JOIN aomcm_complaintypeconfig_det 
            ON num_complntcfg_levelid = :levelId
            AND num_complntcfg_complnttypeid = num_complnt_cmplttypeid
          
          WHERE num_complaintmast_ulbid = :orgId
            AND var_complnt_currentstatus <> 'CL'
            ${deptCondition}
            ${prabhagCondition}
            AND TRUNC(dat_complnt_cmplregdate) >= TO_DATE(:fromDate,'dd-MM-yyyy')
            AND TRUNC(dat_complnt_cmplregdate) <= TO_DATE(:toDate,'dd-MM-yyyy')
        )
        GROUP BY deptid, deptname, complnttyp_type, num_complnttyp_id
        ORDER BY deptname
      ) a
      WHERE pending > 0
      ORDER BY ROWNUM
    `;

    // console.log("QUERY:", query);

    const result = await connection.execute(
      query,
      {
        orgId: Number(orgId),
        levelId: Number(levelId),
        fromDate,
        toDate
      },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });

  } catch (err) {
    console.error("ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: err.message
    });
  } finally {
    if (connection) await connection.close();
  }
};

async function getAgingComplaintSummary(req, res) {
  let connection;

  try {
    const { orgId, fromDate, toDate, deptId } = req.body;

    if (!orgId || !fromDate || !toDate) {
      return res.status(400).json({
        success: false,
        message: "orgId, fromDate and toDate are required",
      });
    }

    connection = await getConnection();

    const binds = {
      orgId: Number(orgId),
      fromDate,
      toDate,
    };

    let deptCondition = "";
    if (deptId && deptId !== "-1" && deptId !== "0") {
      deptCondition = "AND d.deptid = :deptId";
      binds.deptId = Number(deptId);
    }

    const query = `
      SELECT
        deptid,
        deptname,
        NVL(SUM(Pending), 0) AS Pending,
        NVL(SUM(Close1), 0) AS Close1,
        NVL(SUM(Total), 0) AS Total,
        NVL(SUM(Es), 0) AS Es,
        NVL(SUM(Demand), 0) AS Demand
      FROM (
        SELECT
          a.deptid,
          deptname AS deptname,
          checkedstatus,
          currentstatus,
          var_cmltdet_srvclstatu AS servicestatus,
          CHECKDATE,
          source,
          CASE WHEN checkedstatus = 'Y' THEN 1 END AS Total,
          CASE WHEN currentstatus <> 'CL' AND checkedstatus = 'Y' THEN 1 END AS Pending,
          CASE WHEN currentstatus = 'CL' THEN 1 END AS Close1,
          CASE
            WHEN (currentstatus <> 'CL' AND checkedstatus = 'Y')
              AND (to_date(sysdate ,'dd-MM-yyyy') - TO_DATE(CHECKDATE, 'dd-MM-yyyy')) > NVL(var_complntcfg_days, 9999)
            THEN 1
          END AS Es,
          CASE WHEN var_cmltdet_crmtype = 'INFO' THEN 1 ELSE 0 END AS Demand
        FROM view_complaint a
        INNER JOIN prop.vw_deptconfig d
          ON a.deptid = d.deptid
          AND a.ulbid = d.ulbid
        LEFT OUTER JOIN aomcm_complaintypeconfig_det
          ON num_complntcfg_levelid = 1
          AND num_complntcfg_complnttypeid = cmplttypeid
        LEFT OUTER JOIN aomcm_complaintdetn_def
          ON cmplno = var_cmltdet_cmplno
          AND cmpldetmaxid = num_cmltdet_id
        WHERE TRUNC(cmplregdate) BETWEEN TO_DATE(:fromDate, 'dd-MM-yyyy') AND TO_DATE(:toDate, 'dd-MM-yyyy')
          AND a.ulbid = :orgId
          ${deptCondition}
      )
      GROUP BY deptname, deptid
      ORDER BY deptname
    `;

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (err) {
    console.error("Error fetching escalation complaint summary:", err);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: err.message,
    });
  } finally {
    if (connection) await connection.close();
  }
}

async function getDepartmentDetails (req, res)  {
  let connection;

  try {
    const { orgId, deptId, fromDate, toDate, status } = req.body;

    // ✅ Validation
    if (!orgId || !deptId || !fromDate || !toDate || !status) {
      return res.status(400).json({
        success: false,
        message: "orgId, deptId, fromDate, toDate, status are required",
      });
    }

    connection = await getConnection();

    let query = `
      SELECT 
        cmplid,
        cmplno,
        custname,
        custcntno,
        cmplregdate,
        complaint,
        deptname,
        var_complnttyp_type AS CMPTYPE,
        a.cmplttypeid,
        var_complsubtype_subtupe AS CMPSUBTYPE,
        a.cmplsubtypid,
        var_compltsts_name AS CMPSTATUS,
        TRUNC(SYSDATE) - TRUNC(cmplregdate) AS datediff
      FROM view_complaint a
      INNER JOIN prop.vw_deptconfig d 
        ON a.deptid = d.deptid AND a.ulbid = d.ulbid
      LEFT JOIN aomcm_complainttype_def 
        ON a.cmplttypeid = num_complnttyp_id
      LEFT JOIN aomcm_complaintsubtype_def 
        ON a.cmplsubtypid = num_complsubtype_id 
        AND num_complsubtype_compltypid = num_complnttyp_id
      LEFT JOIN aomcm_complaintstatus_def 
        ON a.currentstatus = var_compltsts_statuscode
      LEFT JOIN aomcm_complaintypeconfig_det
        ON num_complntcfg_levelid = 1
        AND num_complntcfg_complnttypeid = cmplttypeid
      LEFT JOIN aomcm_complaintdetn_def
        ON cmplno = var_cmltdet_cmplno 
        AND cmpldetmaxid = num_cmltdet_id
      WHERE checkdate IS NOT NULL
        AND a.deptid = :deptId
        AND a.ulbid = :orgId
        AND TRUNC(cmplregdate) BETWEEN 
            TO_DATE(:fromDate, 'dd-MM-yyyy') 
        AND TO_DATE(:toDate, 'dd-MM-yyyy')
    `;

    const binds = {
      orgId: Number(orgId),
      deptId: Number(deptId),
      fromDate,
      toDate,
    };

    // ✅ Dynamic status condition
    if (status === "Close") {
      query += ` AND var_compltsts_name = 'Close' `;
    } 
    else if (status === "Pending") {
      query += ` AND var_compltsts_name <> 'Close' `;
    } 
    else if (status === "Escalation") {
      query += `
        AND (currentstatus <> 'CL' AND checkedstatus = 'Y')
        AND (TRUNC(SYSDATE) - TRUNC(checkdate)) > NVL(var_complntcfg_days, 9999)
      `;
    } 
    else if (status === "Demand") {
      query += ` AND crmtype = 'मागणी' `;
    }

    query += ` ORDER BY cmplno DESC`;

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });

  } catch (error) {
    console.error("Error fetching department details:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  } finally {
    if (connection) await connection.close();
  }
};

async function getAgingComplaintDetails(req, res) {
  let connection;

  try {
    const {
      orgId,
      deptId,
      fromDate,
      toDate,
      sourceId,
      flag,
    } = req.body;

    // ✅ Validation
    if (!orgId || !deptId || !fromDate || !toDate) {
      return res.status(400).json({
        success: false,
        message: "orgId, deptId, fromDate, toDate are required",
      });
    }

    connection = await getConnection();

    // ✅ Base Query
    let query = `
      SELECT *
      FROM Vw_AgingCompdetls
      WHERE deptid = :deptId
        AND ulbid = :orgId
        AND TRUNC(cmplregdate) BETWEEN TO_DATE(:fromDate, 'DD-MM-YYYY')
                                    AND TO_DATE(:toDate, 'DD-MM-YYYY')
    `;

    const binds = {
      deptId: Number(deptId),
      orgId: Number(orgId),
      fromDate,
      toDate,
    };

    // ✅ Source Filter
    if (sourceId && sourceId !== "-1") {
      query += ` AND sourceid = :sourceId`;
      binds.sourceId = sourceId;
    }

    // ✅ Flag Conditions
    if (flag) {
      switch (flag) {
        case "Aging0_7":
          query += `
            AND TRUNC(SYSDATE) - TRUNC(cmplregdate) < 8
            AND currentstatus <> 'Closed'
          `;
          break;

        case "Aging8_14":
          query += `
            AND TRUNC(SYSDATE) - TRUNC(cmplregdate) >= 8
            AND TRUNC(SYSDATE) - TRUNC(cmplregdate) < 15
            AND currentstatus <> 'Closed'
          `;
          break;

        case "Aging15_21":
          query += `
            AND TRUNC(SYSDATE) - TRUNC(cmplregdate) >= 15
            AND TRUNC(SYSDATE) - TRUNC(cmplregdate) < 22
            AND currentstatus <> 'Closed'
          `;
          break;

        case "Aging21":
          query += `
            AND TRUNC(SYSDATE) - TRUNC(cmplregdate) >= 22
            AND currentstatus <> 'Closed'
          `;
          break;

        case "TotalPending":
          query += ` AND currentstatus <> 'Closed'`;
          break;

        case "Closed":
          query += ` AND currentstatus = 'Closed'`;
          break;

        default:
          break;
      }
    }

    query += ` ORDER BY cmplregdate DESC`;

    // ✅ Execute
    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });

  } catch (err) {
    console.error("❌ Error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: err.message,
    });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Error closing connection:", err);
      }
    }
  }
}

const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer");
const Handlebars = require("handlebars");
const getcompAnalysisMMC = async (req, res) => {
  let connection;

  try {
    const {
      ulbid,
      categoryFilter,
      timeFilter,
      fromDate,
      toDate,
      status,
      performance
    } = req.body;

    connection = await getConnection();

    //  Step 1: Type selection
    let typeSelect = "";

    if (categoryFilter === "btnPrabhg") {
      typeSelect = `
        CASE WHEN prabhag_name IS NULL THEN 'Ho' ELSE prabhag_name END AS typename,
        CASE WHEN prabhag_id IS NULL THEN 1461 ELSE prabhag_id END AS typeid
      `;
    } else if (categoryFilter === "btnComptyp") {
      typeSelect = `comptypename AS typename, cmpltypid AS typeid`;
    } else if (categoryFilter === "btnmobnum") {
      typeSelect = `TO_CHAR(custcntno) AS typename, TO_CHAR(custcntno) AS typeid`;
    } else {
      typeSelect = `deptengname AS typename, deptid AS typeid`;
    }

    //  Step 2: Time filter
    let timeCondition = "";

    if (timeFilter === "btnlstcurrentday") {
      timeCondition = "AND TRUNC(dt) = TRUNC(SYSDATE)";
    } else if (timeFilter === "btnthirtydys") {
      timeCondition = "AND TRUNC(dt) BETWEEN TRUNC(SYSDATE)-30 AND TRUNC(SYSDATE)";
    } else if (timeFilter === "btnoneeightydys") {
      timeCondition = "AND TRUNC(dt) BETWEEN TRUNC(SYSDATE)-179 AND TRUNC(SYSDATE)";
    } else if (timeFilter === "btnlstseven") {
      timeCondition = "AND TRUNC(dt) BETWEEN TRUNC(SYSDATE)-6 AND TRUNC(SYSDATE)";
    } else if (timeFilter === "btnthrsixtydys") {
      timeCondition = "AND TRUNC(dt) BETWEEN TRUNC(SYSDATE)-359 AND TRUNC(SYSDATE)";
    } else if (timeFilter === "btndatefilter") {
      if (!fromDate || !toDate) {
        return res.status(400).json({
          success: false,
          message: "From Date and To Date required"
        });
      }

      timeCondition = `
        AND TRUNC(dt) BETWEEN 
        TO_DATE(:fromDate, 'DD/MM/YYYY') 
        AND TO_DATE(:toDate, 'DD/MM/YYYY')
      `;
    }

    //  Step 3: Order by logic
   let orderBy = "";
let closeBracket = "";
let outerOrder = "";

//  Status आधारित order
if (status === "Rc") orderBy = "ORDER BY 3";
else if (status === "RS") orderBy = "ORDER BY 2";
else if (status === "CP") orderBy = "ORDER BY 4";
else if (status === "CPA") orderBy = "ORDER BY 4 ASC";
else if (status === "CPD") orderBy = "ORDER BY 4 DESC";

//  Performance (Top / Bottom / All)
if (performance === "T") {
  if (status !== "CPA" && status !== "CPD") {
    orderBy += " DESC";
  }
  closeBracket = ") WHERE ROWNUM <= 10";
} 
else if (performance === "B") {
  if (status !== "CPA" && status !== "CPD") {
    orderBy += " ASC";
  }
  closeBracket = ") WHERE ROWNUM <= 10";
} 
else {
  closeBracket = ")";
}

//  Final special sorting (CPA / CPD)
if (status === "CPA" || status === "CPD") {
  if (performance === "T") {
    outerOrder = " ORDER BY numresperc DESC";
  } else if (performance === "B") {
    outerOrder = " ORDER BY numresperc ASC";
  }
}
    //  Step 4: Main query
    let query = `
      SELECT * FROM (
        SELECT * FROM (
          SELECT 
            NVL(SUM(Pending),0) AS Pending,
            NVL(SUM(Close),0) AS Resolved,
            NVL(SUM(Pending)+SUM(Close),0) AS Received,

            CASE 
              WHEN (SUM(Pending)+SUM(Close)) > 0 
              THEN ROUND((SUM(Close)*100)/(SUM(Pending)+SUM(Close)),2)
              ELSE 0 
            END AS numresperc,

            CASE 
              WHEN (SUM(Pending)+SUM(Close)) > 0 
              THEN TO_CHAR(ROUND((SUM(Close)*100)/(SUM(Pending)+SUM(Close)),2)) || '%'
              ELSE '0%'
            END AS ResolvedPercentage,

            typename, typeid

          FROM (
            SELECT 
              work_assign + Pending AS Pending,
              Close,
              ${typeSelect}
            FROM view_analysisMMCdtls_web
            WHERE 1=1
            ${timeCondition}
            AND ulbid = :ulbid
          )
          GROUP BY typename, typeid
    ${orderBy}
  ${closeBracket}
)
${outerOrder}`;

    //  Execute
 const binds = { ulbid };

if (timeFilter === "btndatefilter") {
  binds.fromDate = fromDate;
  binds.toDate = toDate;
}

const result = await connection.execute(
  query,
  binds,
  { outFormat: oracledb.OUT_FORMAT_OBJECT }
);

    res.json({
      success: true,
      data: result.rows
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  } finally {
    if (connection) await connection.close();
  }
};

function formatDate(date) {
  if (!date) return "";

  const d = new Date(date);

  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();

  return `${day}/${month}/${year}`;
}

const templatePath = path.resolve(__dirname, "AIReportTemplate.html");


const getCompReportMMC = async (req, res) => {
  let connection;

  try {
    const {
      ulbid,
      categoryFilter,
      timeFilter,
      fromDate,
      toDate,
      prabhagId,
      cmptype,
      strcrmtype
    } = req.body;

    connection = await getConnection();
 
    const binds = {
      ulbid,
      prabhagId
    };
    
    //  1. Name field selection
    let nameField = "var_dept_engname";

    if (categoryFilter === "btnPrabhg") {
      nameField = "var_ward_name";
    } else if (categoryFilter === "btnComptyp") {
      nameField = "comptypename";
    }

    //  2. Time condition
    let timeCondition = "";

    if (timeFilter === "btnlstcurrentday") {
      timeCondition = "AND TRUNC(a.dat_complnt_cmplregdate)= TRUNC(SYSDATE)";
    } else if (timeFilter === "btnthirtydys") {
      timeCondition = "AND TRUNC(a.dat_complnt_cmplregdate) BETWEEN TRUNC(SYSDATE)-30 AND TRUNC(SYSDATE)";
    } else if (timeFilter === "btnoneeightydys") {
      timeCondition = "AND TRUNC(a.dat_complnt_cmplregdate) BETWEEN TRUNC(SYSDATE)-179 AND TRUNC(SYSDATE)";
    } else if (timeFilter === "btnlstseven") {
      timeCondition = "AND TRUNC(a.dat_complnt_cmplregdate) BETWEEN TRUNC(SYSDATE)-6 AND TRUNC(SYSDATE)";
    } else if (timeFilter === "btndatefilter") {
      timeCondition = `
        AND TRUNC(a.dat_complnt_cmplregdate) BETWEEN 
        TO_DATE(:fromDate,'DD/MM/YYYY') 
        AND TO_DATE(:toDate,'DD/MM/YYYY')
      `;
    } else {
      timeCondition = "AND TRUNC(a.dat_complnt_cmplregdate) BETWEEN TRUNC(SYSDATE)-359 AND TRUNC(SYSDATE)";
    }

    //  3. Entry type condition
    let entryTypeCondition = "";
    if (strcrmtype) {
      entryTypeCondition = "AND a.var_complnt_complaintentrytype = :strcrmtype";
    } else {
      entryTypeCondition = "AND a.var_complnt_complaintentrytype IN ('W','RTS')";
    }

    //  4. Category filter condition
    let categoryCondition = "";

    if (categoryFilter === "btnPrabhg") {
      categoryCondition = "AND num_ward_id = :prabhagId";
    } else if (categoryFilter === "btnmobnum") {
      categoryCondition = "AND a.num_complnt_custcntno = :prabhagId";
    } else {
      categoryCondition = "AND a.num_complnt_deptid = :prabhagId";
    }

    //  5. Status filter
        let statusCondition = "";

        if (cmptype) {
          const cmptypeArr = cmptype.split(",").map(v => v.trim());

          const placeholders = cmptypeArr
            .map((_, i) => `:cmptype${i}`)
            .join(",");

          statusCondition = `AND a.var_complnt_currentstatus IN (${placeholders})`;

          cmptypeArr.forEach((val, i) => {
            binds[`cmptype${i}`] = val;
          });
        }

    //  6. Main query
    let query = `
      SELECT 
        complaintno compno,
        cmpl_regdate compdate,
        complaint_name compname,
        mobno contno,
        dep_name deptname,
        assgnuser,
        cmpstatus compstatus,
        remarkdatea resdate,
        userremark remark,
        0 countcrm,
        complaint_description
      FROM (
        SELECT 
          ${nameField} name,
          var_dept_engname dep_name,
          a.var_complnt_cmplno complaintno,
          a.dat_complnt_cmplregdate cmpl_regdate,
          a.var_complnt_custname complaint_name,
          a.num_complnt_custcntno mobno,
          cd.num_cmltdet_assgnuserid assgnuser,
          cd.var_cmltdet_remark userremark,
          cd.dat_cmltdet_upddate remarkdatea,
          var_compltsts_name cmpstatus,
          a.var_complnt_currentstatus,
          a.var_complnt_complaint complaint_description

        FROM aomcm_complaintmast_def a

        LEFT JOIN prop.aoms_ward_mas 
          ON num_ward_id = a.num_complnt_prabhagid

        LEFT JOIN admins.aoms_dept_mas 
          ON num_dept_id = a.num_complnt_deptid

        LEFT JOIN aomcm_complaintstatus_def 
          ON var_complnt_currentstatus = var_compltsts_statuscode

        LEFT JOIN aomcm_complaintdetn_def cd 
          ON var_complnt_cmplno = var_cmltdet_cmplno  
          AND num_complaintmast_ulbid = num_complaintdetn_ulbid
          AND var_cmltdet_srvclstatu = a.var_complnt_currentstatus

        WHERE 1=1
        ${timeCondition}
        ${entryTypeCondition}
        ${categoryCondition}
        ${statusCondition}
        AND a.num_complaintmast_ulbid = :ulbid
      )

      ORDER BY cmpl_regdate DESC
    `;

    if (timeFilter === "btndatefilter") {
      binds.fromDate = fromDate;
      binds.toDate = toDate;
    }

    if (strcrmtype) {
      binds.strcrmtype = strcrmtype;
    }

    //  Execute
    const result = await connection.execute(
      query,
      binds,
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    // res.json({
    //   success: true,
    //   data: result.rows
    // });
   const data = result.rows;
    const formattedData = data.map((row, index) => ({
  ...row,
    SR: index + 1, 
  COMPDATE: formatDate(row.COMPDATE),
  RESDATE: formatDate(row.RESDATE),
}));
    const finalData = {
      rows: formattedData
    };
         const templateSource = fs.readFileSync(templatePath, "utf8");
    const template = Handlebars.compile(templateSource);
    const html = template(finalData);

    const chromePath = path.resolve(
    __dirname,
    "../../../../node_modules/puppeteer/.cache/puppeteer/chrome/win64-135.0.7049.84/chrome-win64/chrome.exe"
    );
    // Generate PDF
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
      executablePath: chromePath,
    });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });

    const pdfBuffer = await page.pdf({ format: "A4",  landscape: true, printBackground: true });

    await browser.close();

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename=complaint-report.pdf`,
    });

    res.end(pdfBuffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  } finally {
    if (connection) await connection.close();
  }
};



module.exports = { getPendingSummary, getComplaintDetailsByDept, getLevels ,getPendingDetails,
  getAgingComplaintSummary,getCompReportMMC,getcompAnalysisMMC,getDepartmentDetails};
