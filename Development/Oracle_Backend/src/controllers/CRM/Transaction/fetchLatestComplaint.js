// const oracledb = require('oracledb');
// const { getConnection } = require('../../../config/database');

// async function fetchLatestComplaint(req, res) {
//   let { fromDate, toDate, ulbId, deptId } = req.query;

//   console.log('Incoming Query:', req.query);

//   let connection;

//   try {
//     connection = await getConnection();

//     // Start building dynamic conditions
//     const conditions = [
//       `(var_complnt_checkedstatus IS NULL OR var_complnt_checkedstatus = 'Y')`,
//       `(var_complnt_checkedby IS NULL OR var_complnt_checkedby = 'Guest')`
//     ];

//     const binds = {};

//     if (fromDate) {
//       conditions.push(`TO_DATE(dat_complnt_cmplregdate) >= TO_DATE(:fromDate, 'YYYY-MM-DD')`);
//       binds.fromDate = fromDate;
//     }

//     if (toDate) {
//       conditions.push(`TO_DATE(dat_complnt_cmplregdate) <= TO_DATE(:toDate, 'YYYY-MM-DD')`);
//       binds.toDate = toDate;
//     }

//     if (ulbId) {
//       conditions.push(`num_complaintmast_ulbid = :ulbId`);
//       binds.ulbId = Number(ulbId);
//     }

//     if (deptId) {
//       conditions.push(`deptid = :deptId`);
//       binds.deptId = Number(deptId);
//     }

//     const query = `
//       WITH complaintrnk AS (
//         SELECT
//             var_complsubtype_subtupe,
//             var_complnttyp_type,
//             num_complnt_id,
//             var_complnt_cmplno,
//             num_complnt_cmplid,
//             num_complnt_deptid,
//             num_complnt_authorizeusrid,
//             num_complnt_cmplttypeid,
//             num_complnt_cmplsubtypid,
//             var_complnt_custname,
//             num_complnt_custcntno,
//             var_complnt_complaint,
//             var_complnt_currentstatus,
//             var_compltsts_name,
//             var_servicsts_name,
//             deptname,
//             dat_complnt_cmplregdate,
//             num_complnt_cmplrefid,
//             var_complnt_complaintentrytype,
//             var_complnt_img_relative,
//             var_complnt_img_absolute,
//             var_complnt_location,
//             dat_complnt_insdate,
//             ROW_NUMBER() OVER (PARTITION BY var_complnt_cmplno ORDER BY dat_complnt_insdate DESC) AS rnk
//         FROM
//             crm.aomcm_complaintmast_def a
//         LEFT JOIN crm.aomcm_complaintstatus_def
//             ON var_complnt_currentstatus = var_compltsts_statuscode
//         LEFT JOIN crm.aomcm_complaintdetn_def
//             ON var_complnt_cmplno = var_cmltdet_cmplno
//         LEFT JOIN crm.aomcm_servicestatus_def
//             ON var_servicsts_code = var_cmltdet_srvclstatu
//         LEFT JOIN crm.aomcm_complainttype_def
//             ON num_complnttyp_id = num_complnt_cmplttypeid
//         LEFT JOIN crm.aomcm_complaintsubtype_def
//             ON num_complsubtype_id = num_complnt_cmplsubtypid
//             AND num_complaintsubtype_ulbid = num_complaintmast_ulbid
//         INNER JOIN prop.vw_deptconfig
//             ON deptid = num_complnt_deptid
//             AND num_complaintmast_ulbid = ulbid
//         WHERE
//             ${conditions.join(' AND ')}
//       )
//       SELECT *
//       FROM complaintrnk
//       WHERE rnk = 1
//       ORDER BY dat_complnt_insdate DESC
//     `;

//     const result = await connection.execute(query, binds, {
//       outFormat: oracledb.OUT_FORMAT_OBJECT
//     });

//     res.status(200).json(result.rows);

//   } catch (err) {
//     console.error("Error fetching complaints:", err);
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

// module.exports = fetchLatestComplaint;

const oracledb = require("oracledb");
const { getConnection } = require("../../../config/database");

function interpolateQuery(query, binds) {
  let interpolated = query;
  for (const key in binds) {
    const value = binds[key];
    const safeValue = typeof value === "string" ? `'${value}'` : value;
    const regex = new RegExp(":" + key + "\\b", "g");
    interpolated = interpolated.replace(regex, safeValue);
  }
  return interpolated;
}

async function fetchLatestComplaint(req, res) {
  let { fromDate, toDate, ulbId, deptId, complaintNo, applino, cmplno } = req.query;
  const targetComplaintNo = complaintNo || applino || cmplno;

  console.log("📥 Incoming Query Params:", req.query);

  let connection;

  try {
    connection = await getConnection();

    const conditions = [];
    const binds = {};

    // If specific complaintNo / applino is provided, search directly by complaint number
    if (targetComplaintNo) {
      conditions.push(`var_complnt_cmplno = :targetComplaintNo`);
      binds.targetComplaintNo = String(targetComplaintNo).trim();
    } else {
      conditions.push(
        `(var_complnt_checkedstatus IS NULL OR var_complnt_checkedstatus = 'Y')`,
      );
      conditions.push(
        `(var_complnt_checkedby IS NULL OR var_complnt_checkedby = 'Guest')`,
      );

      if (fromDate) {
        conditions.push(
          `TO_DATE(dat_complnt_cmplregdate) >= TO_DATE(:fromDate, 'YYYY-MM-DD')`,
        );
        binds.fromDate = fromDate;
      }

      if (toDate) {
        conditions.push(
          `TO_DATE(dat_complnt_cmplregdate) <= TO_DATE(:toDate, 'YYYY-MM-DD')`,
        );
        binds.toDate = toDate;
      }
    }

    if (ulbId) {
      conditions.push(`num_complaintmast_ulbid = :ulbId`);
      binds.ulbId = Number(ulbId);
    }

    // Handle multiple deptId values (applied for standard list search)
    if (deptId && !targetComplaintNo) {
      const deptIds = deptId
        .split(",")
        .map((id) => id.trim())
        .filter((id) => id);
      const deptBindKeys = [];

      deptIds.forEach((id, index) => {
        const bindKey = `deptId${index}`;
        deptBindKeys.push(`:${bindKey}`);
        binds[bindKey] = Number(id);
      });

      if (deptBindKeys.length > 0) {
        conditions.push(`deptid IN (${deptBindKeys.join(", ")})`);
      }
    }

    const query = `
      WITH complaintrnk AS (
        SELECT 
            var_complsubtype_subtupe, 
            var_complnttyp_type, 
            num_complnt_id,
            var_complnt_cmplno,
            num_complnt_cmplid,
            num_complnt_deptid,
            num_complnt_authorizeusrid,
            num_complnt_cmplttypeid,
            num_complnt_cmplsubtypid,
            var_complnt_custname,
            num_complnt_custcntno,
            var_complnt_complaint,
            var_complnt_currentstatus,
            var_compltsts_name,
            var_servicsts_name,
            deptname,
            dat_complnt_cmplregdate,
            num_complnt_cmplrefid,
            var_complnt_complaintentrytype,
            var_complnt_img_relative,
            var_complnt_img_absolute,
            var_complnt_location,
            dat_complnt_insdate, 
            ROW_NUMBER() OVER (PARTITION BY var_complnt_cmplno ORDER BY dat_complnt_insdate DESC) AS rnk
        FROM 
            crm.aomcm_complaintmast_def a
        LEFT JOIN crm.aomcm_complaintstatus_def 
            ON var_complnt_currentstatus = var_compltsts_statuscode
        LEFT JOIN crm.aomcm_complaintdetn_def 
            ON var_complnt_cmplno = var_cmltdet_cmplno
        LEFT JOIN crm.aomcm_servicestatus_def 
            ON var_servicsts_code = var_cmltdet_srvclstatu
        LEFT JOIN crm.aomcm_complainttype_def 
            ON num_complnttyp_id = num_complnt_cmplttypeid
        LEFT JOIN crm.aomcm_complaintsubtype_def 
            ON num_complsubtype_id = num_complnt_cmplsubtypid 
            AND num_complaintsubtype_ulbid = num_complaintmast_ulbid
        INNER JOIN prop.vw_deptconfig 
            ON deptid = num_complnt_deptid 
            AND num_complaintmast_ulbid = ulbid
        WHERE 
            ${conditions.join(" AND ")}
      )
      SELECT * 
      FROM complaintrnk 
      WHERE rnk = 1 
      ORDER BY dat_complnt_insdate DESC
    `;

    console.log("\n📝 Raw SQL Query:\n", query);
    console.log("\n🔗 Bind Parameters:\n", binds);
    console.log(
      "\n🔍 Interpolated SQL Query:\n",
      interpolateQuery(query, binds),
    );

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    res.status(200).json(result.rows);
  } catch (err) {
    console.error("❌ Error fetching complaints:", err);
    res
      .status(500)
      .json({ message: "Internal Server Error", error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("⚠️ Error closing DB connection:", err);
      }
    }
  }
}

module.exports = fetchLatestComplaint;
