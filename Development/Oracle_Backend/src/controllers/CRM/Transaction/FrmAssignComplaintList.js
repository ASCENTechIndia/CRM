

const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

// const getFilteredComplaints = async (req, res) => {
//   let connection;

//   try {
//     const {
//       fromDate,
//       toDate,
//       deptId,
//       prabhagId,
//       ulbId,
//       complaintTypeId,
//       complaintSubTypeId,
//       status,
//     } = req.query;

//     connection = await getConnection();

//     let query = `
//       SELECT
//         num_complnt_id,
//         var_complnt_cmplno,
//         num_complnt_cmplid,
//         num_complnt_deptid,
//         num_complnt_authorizeusrid,
//         num_complnt_cmplttypeid,
//         num_complnt_cmplsubtypid,
//         var_complnt_custname,
//         num_complnt_custcntno,
//         var_complnt_complaint,
//         deptname,
//         var_complnt_currentstatus,
//         var_compltsts_name,
//         TO_CHAR(dat_complnt_cmplregdate, 'DD/MM/YYYY') AS dat_complnt_cmplregdate,
//         num_complnt_cmplrefid,
//         var_complnt_complaintentrytype,
//         var_complnt_img_relative,
//         var_complnt_img_absolute,
//         var_complnt_location
//       FROM
//         crm.aomcm_complaintmast_def a
//         LEFT JOIN crm.aomcm_complaintstatus_def
//           ON var_complnt_currentstatus = var_compltsts_statuscode
//         INNER JOIN prop.vw_deptconfig
//           ON num_complnt_deptid = deptid
//           AND num_complaintmast_ulbid = :ulbId
//       WHERE
//         var_complnt_checkedstatus = 'Y'
//         AND var_complnt_currentstatus <> 'CL'
//     `;

//     const bindParams = {
//       ulbId: ulbId ? parseInt(ulbId) : undefined
//     };

//     if (deptId) {
//       query += ` AND num_complnt_deptid = :deptId`;
//       bindParams.deptId = parseInt(deptId);
//     }

//     if (fromDate) {
//       query += ` AND dat_complnt_cmplregdate >= TO_DATE(:fromDate, 'DD-MM-YYYY')`;
//       bindParams.fromDate = fromDate;
//     }

//     if (toDate) {
//       // Convert toDate to next day to include all entries on the actual toDate
//       const [day, month, year] = toDate.split('-').map(Number);
//       const toDateObj = new Date(year, month - 1, day);
//       toDateObj.setDate(toDateObj.getDate() + 1); // Add one day

//       const dd = String(toDateObj.getDate()).padStart(2, '0');
//       const mm = String(toDateObj.getMonth() + 1).padStart(2, '0');
//       const yyyy = toDateObj.getFullYear();

//       const toDatePlusOne = `${dd}-${mm}-${yyyy}`;

//       query += ` AND dat_complnt_cmplregdate < TO_DATE(:toDatePlusOne, 'DD-MM-YYYY')`;
//       bindParams.toDatePlusOne = toDatePlusOne;
//     }

//     if (prabhagId) {
//       query += ` AND num_complnt_prabhagid = :prabhagId`;
//       bindParams.prabhagId = parseInt(prabhagId);
//     }

//     if (complaintTypeId) {
//       query += ` AND num_complnt_cmplttypeid = :complaintTypeId`;
//       bindParams.complaintTypeId = parseInt(complaintTypeId);
//     }

//     if (complaintSubTypeId) {
//       query += ` AND num_complnt_cmplsubtypid = :complaintSubTypeId`;
//       bindParams.complaintSubTypeId = parseInt(complaintSubTypeId);
//     }

//     if (status) {
//       query += ` AND var_complnt_currentstatus = :status`;
//       bindParams.status = status;
//     }

//     query += ` ORDER BY dat_complnt_insdate DESC`;

//     const result = await connection.execute(query, bindParams, {
//       outFormat: oracledb.OUT_FORMAT_OBJECT
//     });

//     // Remove duplicates by complaint ID
//     const uniqueComplaints = [];
//     const seenIds = new Set();

//     for (const row of result.rows) {
//       if (!seenIds.has(row.NUM_COMPLNT_ID)) {
//         seenIds.add(row.NUM_COMPLNT_ID);
//         uniqueComplaints.push(row);
//       }
//     }

//     res.status(200).json({ success: true, data: uniqueComplaints });

//   } catch (err) {
//     console.error('Error fetching complaints:', err);
//     res.status(500).json({ success: false, message: 'Internal Server Error', error: err.message });
//   } finally {
//     if (connection) {
//       try {
//         await connection.close();
//       } catch (closeErr) {
//         console.error('Error closing connection:', closeErr);
//       }
//     }
//   }
// };

const getFilteredComplaints = async (req, res) => {
  let connection;

  try {
    const {
      fromDate,
      toDate,
      deptIds,
      prabhagIds,
      ulbId,
      complaintNo
    } = req.query;

    connection = await getConnection();

    let query = `
      SELECT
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
          deptname,
          var_complnt_currentstatus,
          var_compltsts_name,
          TO_CHAR(dat_complnt_cmplregdate, 'DD/MM/YYYY') AS dat_complnt_cmplregdate,
          num_complnt_cmplrefid,
          var_complnt_complaintentrytype,
          var_complnt_img_relative,
          var_complnt_img_absolute,
          var_complnt_location
      FROM crm.aomcm_complaintmast_def a
      LEFT JOIN crm.aomcm_complaintstatus_def
          ON var_complnt_currentstatus = var_compltsts_statuscode
      INNER JOIN prop.vw_deptconfig
          ON num_complnt_deptid = deptid
          AND num_complaintmast_ulbid = ulbId
      WHERE
          var_complnt_checkedstatus = 'Y'
          AND var_complnt_currentstatus <> 'CL'
    `;


    // ================= DEPARTMENT IDS =================
    // Example: deptIds=1,5,6,8
    let bindParams = {};

    if (deptIds) {

      const deptArray = deptIds
        .split(",")
        .map(id => parseInt(id.trim()))
        .filter(id => !isNaN(id));

      if (deptArray.length > 0) {

        const deptPlaceholders = deptArray
          .map((_, index) => `:dept${index}`)
          .join(",");

        query += `
          AND deptid IN (${deptPlaceholders})
        `;

        deptArray.forEach((id, index) => {
          bindParams[`dept${index}`] = id;
        });
      }
    }

    // ================= COMPLAINT NUMBER =================

    if (complaintNo) {

      query += `
        AND var_complnt_cmplno LIKE :complaintNo
      `;

      bindParams.complaintNo = `%${complaintNo}%`;
    }

    // ================= FROM DATE =================

    if (fromDate) {

      query += `
        AND dat_complnt_cmplregdate >= TO_DATE(:fromDate, 'DD-MM-YYYY')
      `;

      bindParams.fromDate = fromDate;
    }

    // ================= TO DATE =================

    if (toDate) {

      query += `
        AND dat_complnt_cmplregdate <= TO_DATE(:toDate, 'DD-MM-YYYY')
      `;

      bindParams.toDate = toDate;
    }

    // ================= PRABHAG IDS =================
    // Example: prabhagIds=2,4,7

    if (prabhagIds) {

      const prabhagArray = prabhagIds
        .split(",")
        .map(id => parseInt(id.trim()))
        .filter(id => !isNaN(id));

      if (prabhagArray.length > 0) {

        const prabhagPlaceholders = prabhagArray
          .map((_, index) => `:prabhag${index}`)
          .join(",");

        query += `
          AND num_complnt_prabhagid IN (${prabhagPlaceholders})
        `;

        prabhagArray.forEach((id, index) => {
          bindParams[`prabhag${index}`] = id;
        });
      }
    }

    // ================= ORDER BY =================

    query += `
      and num_complaintmast_ulbid=:ulbId
      ORDER BY dat_complnt_insdate DESC
    `;
     bindParams.ulbId = Number(ulbId);

    console.log("QUERY :", query);
    console.log("BINDS :", bindParams);

    const result = await connection.execute(
      query,
      bindParams,
      {
        outFormat: oracledb.OUT_FORMAT_OBJECT
      }
    );

    // ================= REMOVE DUPLICATES =================

    const uniqueComplaints = [];
    const seenIds = new Set();

    for (const row of result.rows) {

      if (!seenIds.has(row.NUM_COMPLNT_ID)) {

        seenIds.add(row.NUM_COMPLNT_ID);

        uniqueComplaints.push(row);
      }
    }

    return res.status(200).json({
      success: true,
      count: uniqueComplaints.length,
      data: uniqueComplaints
    });

  } catch (err) {

    console.error("Error fetching complaints :", err);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: err.message
    });

  } finally {

    if (connection) {

      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing connection :", closeErr);
      }
    }
  }
};

module.exports = getFilteredComplaints;
