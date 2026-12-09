const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

// crm dashboard
const getComplaintStatusMMC = async (req, res) => {
  let connection;
  try {
  const { ulbid, userId, crmType = "CRM" } = req.body;
    if (!ulbid || !userId) {
      return res.status(400).json({
        success: false,
        message: "ulbid and userId are required",
      });
    }

    connection = await getConnection();

    // 🔹 Step 1: Get dept IDs
    const deptQuery = `
      SELECT RTRIM(LISTAGG(num_crmuserdept_deptid, ',') 
      WITHIN GROUP (ORDER BY num_crmuserdept_deptid), ',') AS dept
      FROM crm.aomcm_crmuserdept_det
      WHERE var_crmuserdept_userid = :userId
      AND num_crmuserdept_ulbid = :ulbid
    `;

    const deptResult = await connection.execute(
      deptQuery,
      { userId, ulbid },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    const deptIds = deptResult.rows[0]?.DEPT;

    let deptCondition = "";

if (deptIds) {
  deptCondition = `AND deptid IN (${deptIds})`;
}
    let crmCondition = "";

if (crmType === "CRM") {
  crmCondition = "AND (var_cmltdet_crmtype = 'CRM' OR var_cmltdet_crmtype IS NULL)";
} else {
  crmCondition = "AND var_cmltdet_crmtype = :crmType";
}
    // 🔹 Step 2: Main Query (same as .NET)
    const query = `
 WITH cte AS (
   SELECT c_ulbid, c_deptid, c_deptname, SUM (count_cl) count_cl
           FROM (
           SELECT deptid c_deptid, deptname c_deptname, 1 count_cl,ulbid c_ulbid
                   FROM prop.vw_deptconfig
                        INNER JOIN crm.aomcm_complaintmast_def
                            ON num_complnt_deptid = deptid
                               AND num_complaintmast_ulbid = ulbid
                        LEFT JOIN crm.aomcm_complaintsubtype_def
                            ON num_complsubtype_compltypid= num_complnt_cmplttypeid
                               AND num_complsubtype_id = num_complnt_cmplsubtypid
                        LEFT JOIN prop.aoms_ward_mas
                            ON num_ward_id = num_complnt_prabhagid
                        LEFT JOIN (SELECT *
                                     FROM (SELECT cd.*,
                                                  ROW_NUMBER () OVER (PARTITION BY cd.var_cmltdet_cmplno, cd.num_complaintdetn_ulbid ORDER BY cd.dat_cmltdet_insdate DESC) rn
                                             FROM crm.aomcm_complaintdetn_def cd)
                                    WHERE rn = 1) cd
                            ON     cd.var_cmltdet_cmplno = var_complnt_cmplno
                               AND cd.num_complaintdetn_ulbid =
                                       num_complaintmast_ulbid
                  WHERE     var_complnt_currentstatus = 'CL'
                        AND var_complnt_complaintentrytype IN ('W', 'RTS')  
             ${crmCondition}
       )
         GROUP BY c_ulbid, c_deptid, c_deptname)
SELECT ulbid, deptid, deptname, SUM (val_0_7) val_0_7,
       SUM (val_8_14) val_8_14, SUM (val_15_21) val_15_21,
       SUM (val_21) val_21,
       NVL (NVL (SUM (val_0_7), 0) + NVL (SUM (val_8_14), 0) + +NVL (SUM (val_15_21), 0) + NVL (SUM (val_21), 0) + NVL (MAX (count_cl), 0), 0) totalreceived,
       NVL (MAX (count_cl), 0) close_comp,
       NVL (NVL (SUM (val_0_7), 0) + NVL (SUM (val_8_14), 0) + +NVL (SUM (val_15_21), 0) + NVL (SUM (val_21), 0), 0) pending
  FROM (SELECT deptid, deptname, num_complsubtype_level1,
               num_complsubtype_level2, num_complsubtype_level3,
               dat_complnt_cmplregdate,
               TRUNC (SYSDATE) - TRUNC (dat_complnt_cmplregdate) datediff,
               CASE WHEN TRUNC (SYSDATE) - TRUNC (dat_complnt_cmplregdate) < 8 THEN 1 ELSE 0 END val_0_7,
               CASE WHEN TRUNC (SYSDATE) - TRUNC (dat_complnt_cmplregdate) >= 8 AND TRUNC (SYSDATE) - TRUNC (dat_complnt_cmplregdate) < 15 THEN 1 ELSE 0 END val_8_14,
               CASE WHEN TRUNC (SYSDATE) - TRUNC (dat_complnt_cmplregdate) >= 15 AND TRUNC (SYSDATE) - TRUNC (dat_complnt_cmplregdate) < 22 THEN 1 ELSE 0 END val_15_21,
               CASE WHEN TRUNC (SYSDATE) - TRUNC (dat_complnt_cmplregdate) >= 22 THEN 1 ELSE 0 END val_21,
               ulbid
          FROM prop.vw_deptconfig
               INNER JOIN crm.aomcm_complaintmast_def
                   ON     num_complnt_deptid = deptid
                      AND num_complaintmast_ulbid = ulbid
               LEFT JOIN crm.aomcm_complaintsubtype_def
                   ON     num_complsubtype_compltypid =
                              num_complnt_cmplttypeid
                      AND num_complsubtype_id = num_complnt_cmplsubtypid
               LEFT JOIN prop.aoms_ward_mas
                   ON num_ward_id = num_complnt_prabhagid
               LEFT JOIN (SELECT *
                            FROM (SELECT cd.*,
                                         ROW_NUMBER () OVER (PARTITION BY cd.var_cmltdet_cmplno, cd.num_complaintdetn_ulbid ORDER BY cd.dat_cmltdet_insdate DESC) rn
                                    FROM crm.aomcm_complaintdetn_def cd)
                           WHERE rn = 1) cd
                   ON     cd.var_cmltdet_cmplno = var_complnt_cmplno
                      AND cd.num_complaintdetn_ulbid =
                              num_complaintmast_ulbid
         WHERE     var_complnt_checkedstatus = 'Y'
               AND var_complnt_currentstatus <> 'CL'
          ${crmCondition}
    ) 
     LEFT JOIN cte ON deptid = c_deptid AND ulbid = c_ulbid
 WHERE ulbid = :ulbid 
    ${deptCondition}
    GROUP BY ulbid, deptid, deptname 
    ORDER BY deptname
    `;

    const result = await connection.execute(
      query,
    {
    ulbid,
    ...(crmType !== "CRM" && { crmType })
  },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    // console.log("Query", query);
    res.json({ success: true, data: result.rows });

  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ success: false });
  } finally {
    if (connection) await connection.close();
  }
};

const getComplaintsbylink = async (req, res) => {
  let connection;
  try {
    const { ulbid, deptid, crmType, status } = req.body;

    if (!ulbid || !deptid || !crmType) {
      return res.status(400).json({
        success: false,
        message: "ulbid, deptid, crmType are required",
      });
    }

    connection = await getConnection();

    // 🔹 Base query
    //  CASE WHEN CMPLDOC IS NOT NULL THEN 'Yes' ELSE 'No' END AS DocStatus,
    let query = `
      SELECT 
        CMPLNO, DEPTID, ULBID, DEPTNAME, COMPLNTTYP_TYPE, 
        CUSTNAME, CUSTCNTNO, EMAIL, COMPLAINT, CMPLREGDATE, 
        CURRENTSTATUS, NUM_COMPLNT_CMPLREFID, COMPSOURCE,
        SOURCEID
      FROM Vw_AgingCompdetls
      WHERE deptid = :deptid
        AND ulbid = :ulbid
        AND CRMTYPE = :crmType
    `;

    // 🔹 Dynamic conditions (same as switch)
    if (status) {
      switch (status) {
        case "0_7":
          query += `
            AND TRUNC(SYSDATE) - TRUNC(cmplregdate) < 8 
            AND currentstatus <> 'Closed'
          `;
          break;

        case "8_14":
          query += `
            AND TRUNC(SYSDATE) - TRUNC(cmplregdate) >= 8 
            AND TRUNC(SYSDATE) - TRUNC(cmplregdate) < 15 
            AND currentstatus <> 'Closed'
          `;
          break;

        case "15_21":
          query += `
            AND TRUNC(SYSDATE) - TRUNC(cmplregdate) >= 15 
            AND TRUNC(SYSDATE) - TRUNC(cmplregdate) < 22 
            AND currentstatus <> 'Closed'
          `;
          break;

        case "21+":
          query += `
            AND TRUNC(SYSDATE) - TRUNC(cmplregdate) >= 22 
            AND currentstatus <> 'Closed'
          `;
          break;

        case "Total_Pending":
          query += `
            AND currentstatus <> 'Closed'
          `;
          break;
      }
    }
const binds = {
  ulbid,
  deptid,
  crmType
};
   const result = await connection.execute(query, binds, {
  outFormat: oracledb.OUT_FORMAT_OBJECT
});
// console.log("ROWS:", result.rows);
// console.log("TYPE:", typeof result.rows);
console.log("QUERY:", query);
res.json({
  success: true,
  data: result.rows
});
  } catch (error) {
    console.error("Error fetching complaint details:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching complaint details",
    });
  } finally {
    if (connection) await connection.close();
  }
};

const getPendingDeptAnalysis = async (req, res) => {
  let connection;

  try {
    const { ulbid, userId, desgId } = req.body;

    if (!ulbid || !userId || !desgId) {
      return res.status(400).json({
        success: false,
        message: "ulbid, userId, desgId required",
      });
    }

    connection = await getConnection();

    const query = `
      SELECT ROWNUM AS SRNO, a.*
      FROM (
        SELECT deptid, deptname, SUM(val_7) AS pending
        FROM (
          SELECT DISTINCT 
            a.deptid,
            deptname,
            dat_complnt_cmplregdate,
            TRUNC(SYSDATE) - TRUNC(dat_complnt_cmplregdate) AS datediff,

            CASE 
              WHEN TRUNC(SYSDATE) - TRUNC(dat_complnt_cmplregdate) > 
                   TO_NUMBER(var_complntcfg_days)
              THEN 1 ELSE 0 
            END AS val_7

          FROM prop.vw_deptconfig a

          INNER JOIN crm.aomcm_complaintmast_def
            ON num_complnt_deptid = a.deptid
            AND num_complaintmast_ulbid = ulbid

          INNER JOIN crm.aomcm_complaintsubtype_def
            ON num_complsubtype_compltypid = num_complnt_cmplttypeid
            AND num_complsubtype_id = num_complnt_cmplsubtypid
            AND num_complaintsubtype_ulbid = num_complaintmast_ulbid

          INNER JOIN admins.vw_deptdesigconfig des
            ON des.desig_id = :desgId

          INNER JOIN crm.aomcm_desigwiselevelconfig_det
            ON num_desiglevlcfg_desigid = des.desig_id
            AND num_desiglevlcfg_ulbid = num_complaintmast_ulbid

          INNER JOIN crm.aomcm_complaintypeconfig_det
            ON num_complntcfg_levelid = num_desiglevlcfg_levelid
            AND num_complntcfg_complnttypeid = num_complnt_cmplttypeid

          WHERE var_complnt_currentstatus <> 'CL'
            AND num_complaintmast_ulbid = :ulbid
            AND num_complnt_deptid IN (
              SELECT num_crmuserdept_deptid
              FROM crm.aomcm_crmuserdept_det
              WHERE var_crmuserdept_userid = :userId
                AND num_crmuserdept_ulbid = :ulbid
            )
        )
        GROUP BY deptid, deptname
        ORDER BY deptname
      ) a
      WHERE pending > 0
      ORDER BY ROWNUM
    `;

    const binds = {
      ulbid,
      userId,
      desgId,
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    res.json({
      success: true,
      data: result.rows,
    });

  } catch (error) {
    console.error("Error fetching pending dept analysis:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching data",
    });
  } finally {
    if (connection) await connection.close();
  }
};

const getSecondmodal = async (req, res) => {
  let connection;
  try {
    const { ulbid, deptId, desgId } = req.body;
    if (!ulbid || !desgId) {
      return res.status(400).json({
        success: false,
        message: "ulbid, desgId required",
      });
    }

    connection = await getConnection();
    let deptCondition = "";
    let binds = { ulbid, desgId };
    if (Array.isArray(deptId) && deptId.length > 0) {
      deptCondition = `AND a.deptid IN (${deptId.join(",")})`;
    } else if (deptId) {
      deptCondition = `AND a.deptid = :deptId`;
      binds.deptId = deptId;
    }

    const query = `
      SELECT ROWNUM, a.*
      FROM (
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
            var_complnttyp_type complnttyp_type,  

            TRUNC(SYSDATE) - TRUNC(dat_complnt_cmplregdate) AS datediff,

            CASE 
              WHEN TRUNC(SYSDATE) - TRUNC(dat_complnt_cmplregdate) > 
                   TO_NUMBER(var_complntcfg_days)
              THEN 1 ELSE 0 
            END AS val_7 

          FROM prop.vw_deptconfig a 

          INNER JOIN crm.aomcm_complaintmast_def 
            ON num_complnt_deptid = a.deptid 
            AND num_complaintmast_ulbid = :ulbid 

          INNER JOIN crm.aomcm_complainttype_def 
            ON num_complnttyp_id = num_complnt_cmplttypeid 
            AND num_complainttype_ulbid = num_complaintmast_ulbid 

          INNER JOIN crm.aomcm_complaintsubtype_def 
            ON num_complsubtype_compltypid = num_complnt_cmplttypeid 
            AND num_complsubtype_id = num_complnt_cmplsubtypid 
            AND num_complaintsubtype_ulbid = num_complaintmast_ulbid 

          INNER JOIN admins.vw_deptdesigconfig des 
            ON des.desig_id = :desgId

          INNER JOIN crm.aomcm_desigwiselevelconfig_det 
            ON num_desiglevlcfg_desigid = des.desig_id 
            AND num_desiglevlcfg_ulbid = num_complaintmast_ulbid 

          INNER JOIN crm.aomcm_complaintypeconfig_det 
            ON num_complntcfg_levelid = num_desiglevlcfg_levelid 
            AND num_complntcfg_complnttypeid = num_complnt_cmplttypeid 

          WHERE var_complnt_currentstatus <> 'CL' 
            AND num_complaintmast_ulbid = :ulbid
            ${deptCondition}
        )
        GROUP BY deptid, deptname, complnttyp_type, num_complnttyp_id 
        ORDER BY deptname
      ) a
      WHERE pending > 0 
      ORDER BY ROWNUM
    `;

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    res.json({
      success: true,
      data: result.rows,
    });

  } catch (error) {
    console.error("Error fetching second modal:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching data",
    });
  } finally {
    if (connection) await connection.close();
  }
};

const getThirdmodal = async (req, res) => {
  let connection;

  try {
    const { ulbid, deptId, compId } = req.body;

    if (!ulbid) {
      return res.status(400).json({
        success: false,
        message: "ulbid required",
      });
    }

    connection = await getConnection();

    let binds = { ulbid };

    let deptCondition = "";
    if (Array.isArray(deptId) && deptId.length > 0) {
      deptCondition = `AND depid IN (${deptId.join(",")})`;
    } else if (deptId) {
      deptCondition = `AND depid = :deptId`;
      binds.deptId = deptId;
    }

    let compCondition = "";
    if (Array.isArray(compId) && compId.length > 0) {
      compCondition = `AND complnttyp_id IN (${compId.join(",")})`;
    } else if (compId) {
      compCondition = `AND complnttyp_id = :compId`;
      binds.compId = compId;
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
      FROM crm.VW_complaint_summaryDetails comp 

      INNER JOIN admins.vw_deptdesigconfig des 
        ON des.desig_id = '5'

      INNER JOIN crm.aomcm_desigwiselevelconfig_det 
        ON num_desiglevlcfg_desigid = des.desig_id 
        AND num_desiglevlcfg_ulbid = comp.ulbid 

      INNER JOIN crm.aomcm_complaintypeconfig_det 
        ON num_complntcfg_levelid = num_desiglevlcfg_levelid 
        AND num_complntcfg_complnttypeid = complnttyp_id 

      WHERE comp.ulbid = :ulbid
        ${deptCondition}
        ${compCondition}
        AND TRUNC(SYSDATE) - TRUNC(regdt) > TO_NUMBER(var_complntcfg_days)

      ORDER BY datediff
    `;

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    res.json({
      success: true,
      data: result.rows,
    });

  } catch (error) {
    console.error("Error fetching third modal:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching data",
    });
  } finally {
    if (connection) await connection.close();
  }
};

const getAdminLevelUsers = async (req, res) => {
  let connection;

  try {
    const { userId, desgName, deptId, ulbid, userDesgId } = req.body;

    if (!userId || !ulbid || !userDesgId) {
      return res.status(400).json({
        success: false,
        message: "userId, ulbid, userDesgId required",
      });
    }

    connection = await getConnection();

    let binds = { userId, ulbid };

    let deptFilter = "";
    if (["AMC", "HOD"].includes(desgName)) {
      deptFilter = " AND dept_id = :deptId ";
      binds.deptId = deptId;
    }

    const query = `
      SELECT DISTINCT desig_id, dept_id FROM (
        
        SELECT DISTINCT desig_id, dept_id 
        FROM admins.vw_deptdesigconfig 
        INNER JOIN crm.aomcm_crmuserdept_det 
          ON num_crmuserdept_deptid = dept_id 
        WHERE var_crmuserdept_userid = :userId 
          AND num_crmuserdept_ulbid = :ulbid
          ${deptFilter}

        UNION ALL

        SELECT DISTINCT desig_id, dept_id 
        FROM admins.vw_deptdesigconfig 
        INNER JOIN admins.aoma_user_Def 
          ON num_user_deptid = dept_id 
          AND num_user_desgid = desig_id 
          AND ulbid = num_user_ulbid 
        WHERE num_user_userid = :userId 
          AND num_user_ulbid = :ulbid
          ${deptFilter}

      ) ORDER BY dept_id
    `;

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    const rows = result.rows || [];

    let isAdminLevelUser = false;
    let adminLevelDept = [];

    rows.forEach((row) => {
      if (Number(row.DESIG_ID) === Number(userDesgId)) {
        isAdminLevelUser = true;
      }
      adminLevelDept.push(row.DEPT_ID);
    });

    res.json({
      success: true,
      isAdminLevelUser,
      adminLevelDept: adminLevelDept.join(","),
      data: rows,
    });

  } catch (error) {
    console.error("Error fetching admin level users:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching admin level users",
    });
  } finally {
    if (connection) await connection.close();
  }
};

module.exports = { getComplaintStatusMMC, getComplaintsbylink, getPendingDeptAnalysis, getSecondmodal, getThirdmodal, getAdminLevelUsers};