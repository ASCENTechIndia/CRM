const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

// async function fetchComplaintSummary(req, res) {
//   let connection;

//   try {
//     const { fromDate, toDate, deptConfig, orgId, complaintSource } = req.query;

//     if (!orgId) {
//       return res.status(400).json({ message: "Missing required orgId" });
//     }

//     // Parse deptConfig
//     let deptIds = [];
//     if (deptConfig) {
//       try {
//         deptIds = Array.isArray(deptConfig) ? deptConfig : JSON.parse(deptConfig);
//       } catch {
//         deptIds = deptConfig.split(',').map(x => x.trim());
//       }
//     }

//     const hasComplaintSource = complaintSource && complaintSource !== "-1" && complaintSource !== "0";

//     connection = await getConnection();

//     const dateFilter = (fromDate && toDate)
//       ? `TRUNC(dat_complnt_cmplregdate) BETWEEN TO_DATE(:fromDate, 'DD-MM-YYYY') AND TO_DATE(:toDate, 'DD-MM-YYYY')`
//       : '1=1';

//     const deptFilter = deptIds.length > 0
//       ? `AND deptid IN (${deptIds.map((_, i) => `:dept${i}`).join(', ')})`
//       : '';

//     const sourceFilter = hasComplaintSource
//       ? `AND var_complnt_sourceid = :complaintSource`
//       : '';

//     const query = `
//       WITH CTE AS (
//         SELECT c_ulbid, C_deptid, c_deptname, SUM(count_cl) AS count_cl 
//         FROM (
//           SELECT deptid AS C_deptid, deptname AS c_deptname, 1 AS count_cl, ulbid AS c_ulbid
//           FROM prop.vw_deptconfig
//           INNER JOIN crm.aomcm_complaintmast_def 
//             ON num_complnt_deptid = deptid AND num_complaintmast_ulbid = ulbid
//           INNER JOIN crm.aomcm_complaintsubtype_def 
//             ON num_complsubtype_compltypid = num_complnt_cmplttypeid 
//             AND num_complsubtype_id = num_complnt_cmplsubtypid
//           WHERE ${dateFilter}
//             AND var_complnt_currentstatus = 'CL'
//             ${sourceFilter}
//         ) 
//         GROUP BY c_ulbid, C_deptid, c_deptname
//       )
//       SELECT 
//         ulbid, deptid, deptname, 
//         SUM(val_0_7) AS val_0_7, 
//         SUM(val_8_14) AS val_8_14, 
//         SUM(val_15_21) AS val_15_21, 
//         SUM(val_21) AS val_21,
//         NVL(SUM(val_0_7), 0) + NVL(SUM(val_8_14), 0) + NVL(SUM(val_15_21), 0) + NVL(SUM(val_21), 0) + NVL(MAX(count_cl), 0) AS totalreceived,
//         NVL(MAX(count_cl), 0) AS close_comp,
//         NVL(SUM(val_0_7), 0) + NVL(SUM(val_8_14), 0) + NVL(SUM(val_15_21), 0) + NVL(SUM(val_21), 0) AS pending
//       FROM (
//         SELECT 
//           deptid, deptname, 
//           num_complsubtype_level1, num_complsubtype_level2, num_complsubtype_level3,
//           dat_complnt_cmplregdate,
//           TRUNC(SYSDATE) - TRUNC(dat_complnt_cmplregdate) AS datediff,
//           CASE WHEN TRUNC(SYSDATE) - TRUNC(dat_complnt_cmplregdate) < 8 THEN 1 ELSE 0 END AS val_0_7,
//           CASE WHEN TRUNC(SYSDATE) - TRUNC(dat_complnt_cmplregdate) BETWEEN 8 AND 14 THEN 1 ELSE 0 END AS val_8_14,
//           CASE WHEN TRUNC(SYSDATE) - TRUNC(dat_complnt_cmplregdate) BETWEEN 15 AND 21 THEN 1 ELSE 0 END AS val_15_21,
//           CASE WHEN TRUNC(SYSDATE) - TRUNC(dat_complnt_cmplregdate) >= 22 THEN 1 ELSE 0 END AS val_21,
//           ulbid
//         FROM prop.vw_deptconfig
//         INNER JOIN crm.aomcm_complaintmast_def 
//           ON num_complnt_deptid = deptid AND num_complaintmast_ulbid = ulbid
//         INNER JOIN crm.aomcm_complaintsubtype_def 
//           ON num_complsubtype_compltypid = num_complnt_cmplttypeid 
//           AND num_complsubtype_id = num_complnt_cmplsubtypid
//         WHERE ${dateFilter}
//           AND var_complnt_currentstatus <> 'CL'
//           ${deptFilter}
//           ${sourceFilter}
//       ) 
//       LEFT JOIN CTE 
//         ON deptid = C_deptid AND ulbid = c_ulbid
//       WHERE ulbid = :orgId
//       GROUP BY ulbid, deptid, deptname
//       ORDER BY deptname
//     `;

//     const bindParams = {
//       orgId
//     };

//     if (fromDate && toDate) {
//       bindParams.fromDate = fromDate;
//       bindParams.toDate = toDate;
//     }

//     if (hasComplaintSource) {
//       bindParams.complaintSource = complaintSource;
//     }

//     deptIds.forEach((id, i) => {
//       bindParams[`dept${i}`] = id;
//     });

//     const result = await connection.execute(query, bindParams, {
//       outFormat: oracledb.OUT_FORMAT_OBJECT
//     });

//     res.status(200).json(result.rows);
//   } catch (err) {
//     console.error("Error fetching complaint summary:", err);
//     res.status(500).json({ message: "Internal Server Error", error: err.message });
//   } finally {
//     if (connection) {
//       try {
//         await connection.close();
//       } catch (err) {
//         console.error("Error closing DB connection:", err);
//       }
//     }
//   }
// }

async function fetchComplaintSummary(req, res) {
  let connection;

  try {
    const { fromDate, toDate, deptConfig, orgId, complaintSource } = req.query;

    if (!orgId) {
      return res.status(400).json({ message: "Missing orgId" });
    }

    connection = await getConnection();

    // ✅ Parse deptConfig safely
    let deptIds = [];
    if (deptConfig) {
      try {
        deptIds = JSON.parse(deptConfig);
      } catch {
        deptIds = deptConfig.split(",");
      }
    }

    deptIds = deptIds
      .map((id) => Number(id))
      .filter((id) => !isNaN(id));

    const hasDept = deptIds.length > 0;

    const hasComplaintSource =
      complaintSource && complaintSource !== "-1" && complaintSource !== "0";

    // ✅ Filters (MATCHING C#)
    const dateFilterCTE =
      fromDate && toDate
        ? `TRUNC(dat_complnt_cmplregdate) BETWEEN TO_DATE(:fromDate,'DD-MM-YYYY') AND TO_DATE(:toDate,'DD-MM-YYYY')`
        : "1=1";

    const dateFilterMain =
      fromDate && toDate
        ? `TRUNC(dat_complnt_insdate) BETWEEN TO_DATE(:fromDate,'DD-MM-YYYY') AND TO_DATE(:toDate,'DD-MM-YYYY')`
        : "1=1";

    const deptFilter = hasDept
      ? `AND deptid IN (${deptIds.map((_, i) => `:dept${i}`).join(",")})`
      : "";

    const sourceFilter = hasComplaintSource
      ? `AND var_complnt_sourceid = :complaintSource`
      : "";

    const excludedDepts = `AND deptid NOT IN (2,2361,1103,1620,14,2341,1763,1217,1079)`;

    const entryTypeFilter = `AND var_complnt_complaintentrytype IN ('W','RTS')`;

    // ✅ FINAL QUERY (C# MATCH)
    const query = `
      WITH CTE AS (
        SELECT c_ulbid, C_deptid, c_deptname, SUM(count_cl) count_cl
        FROM (
          SELECT 
            deptid C_deptid,
            deptname c_deptname,
            1 count_cl,
            ulbid c_ulbid
          FROM prop.vw_deptconfig
          INNER JOIN aomcm_complaintmast_def 
            ON num_complnt_deptid = deptid 
            AND num_complaintmast_ulbid = ulbid
          LEFT JOIN aomcm_complaintsubtype_def 
            ON num_complsubtype_compltypid = num_complnt_cmplttypeid 
            AND num_complsubtype_id = num_complnt_cmplsubtypid
          INNER JOIN prop.aoms_ward_mas 
            ON num_ward_id = num_complnt_prabhagid
          WHERE ${dateFilterCTE}
            AND var_complnt_currentstatus = 'CL'
            ${entryTypeFilter}
            ${excludedDepts}
            ${sourceFilter}
        )
        GROUP BY c_ulbid, C_deptid, c_deptname
      )

      SELECT 
        ulbid,
        deptid,
        deptname,
        SUM(val_0_7) val_0_7,
        SUM(val_8_14) val_8_14,
        SUM(val_15_21) val_15_21,
        SUM(val_21) val_21,
        NVL(
          NVL(SUM(val_0_7),0) +
          NVL(SUM(val_8_14),0) +
          NVL(SUM(val_15_21),0) +
          NVL(SUM(val_21),0) +
          NVL(MAX(count_cl),0),
        0) totalreceived,
        NVL(MAX(count_cl),0) close_comp,
        NVL(
          NVL(SUM(val_0_7),0) +
          NVL(SUM(val_8_14),0) +
          NVL(SUM(val_15_21),0) +
          NVL(SUM(val_21),0),
        0) pending

      FROM (
        SELECT 
          deptid,
          deptname,
          num_complsubtype_level1,
          num_complsubtype_level2,
          num_complsubtype_level3,
          dat_complnt_cmplregdate,
          TRUNC(SYSDATE) - TRUNC(dat_complnt_cmplregdate) datediff,

          CASE WHEN TRUNC(SYSDATE) - TRUNC(dat_complnt_cmplregdate) < 8 THEN 1 ELSE 0 END val_0_7,
          CASE WHEN TRUNC(SYSDATE) - TRUNC(dat_complnt_cmplregdate) >= 8 
               AND TRUNC(SYSDATE) - TRUNC(dat_complnt_cmplregdate) < 15 THEN 1 ELSE 0 END val_8_14,
          CASE WHEN TRUNC(SYSDATE) - TRUNC(dat_complnt_cmplregdate) >= 15 
               AND TRUNC(SYSDATE) - TRUNC(dat_complnt_cmplregdate) < 22 THEN 1 ELSE 0 END val_15_21,
          CASE WHEN TRUNC(SYSDATE) - TRUNC(dat_complnt_cmplregdate) >= 22 THEN 1 ELSE 0 END val_21,

          ulbid

        FROM prop.vw_deptconfig
        INNER JOIN aomcm_complaintmast_def 
          ON num_complnt_deptid = deptid 
          AND num_complaintmast_ulbid = ulbid
        LEFT JOIN aomcm_complaintsubtype_def 
          ON num_complsubtype_compltypid = num_complnt_cmplttypeid 
          AND num_complsubtype_id = num_complnt_cmplsubtypid
        INNER JOIN prop.aoms_ward_mas 
          ON num_ward_id = num_complnt_prabhagid

        WHERE ${dateFilterMain}
          AND var_complnt_checkedstatus = 'Y'
          AND var_complnt_currentstatus <> 'CL'
          ${excludedDepts}
          ${deptFilter}
          ${sourceFilter}
      )

      LEFT JOIN CTE 
        ON deptid = C_deptid 
        AND ulbid = c_ulbid

      WHERE ulbid = :orgId

      GROUP BY ulbid, deptid, deptname
      ORDER BY deptname
    `;

    const bindParams = {
      orgId: Number(orgId),
    };

    if (fromDate && toDate) {
      bindParams.fromDate = fromDate;
      bindParams.toDate = toDate;
    }

    if (hasComplaintSource) {
      bindParams.complaintSource = complaintSource;
    }

    deptIds.forEach((id, i) => {
      bindParams[`dept${i}`] = id;
    });

    const result = await connection.execute(query, bindParams, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    res.json(result.rows);

  } catch (err) {
    console.error("ERROR:", err);
    res.status(500).json({
      message: "Internal Server Error",
      error: err.message,
    });
  } finally {
    if (connection) await connection.close();
  }
}

module.exports = fetchComplaintSummary;
