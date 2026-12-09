const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchUserComplaintSummary(req, res) {
  const { ulbId, fromDate, toDate, selectedUserId, prabhagIds } = req.query;

  if (!ulbId || !fromDate || !toDate) {
    return res.status(400).json({ message: "Missing required parameters: 'ulbId', 'fromDate', or 'toDate'" });
  }

  let connection;

  try {
    connection = await getConnection();

    let filters = `TRUNC(CM.dat_complnt_cmplregdate) BETWEEN TO_DATE(:fromDate, 'dd-MM-yyyy') AND TO_DATE(:toDate, 'dd-MM-yyyy')
                   AND AD.num_user_ulbid = :ulbId`;

    const binds = {
      ulbId,
      fromDate,
      toDate
    };

    // Optional filters
    if (selectedUserId) {
      filters += ` AND AD.num_user_userid = :selectedUserId`;
      binds.selectedUserId = parseInt(selectedUserId);
    }

    if (prabhagIds) {
      const prabhagArray = prabhagIds.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
      if (prabhagArray.length > 0) {
        const prabhagBindKeys = prabhagArray.map((_, idx) => `:prabhag${idx}`);
        filters += ` AND CM.num_complnt_prabhagid IN (${prabhagBindKeys.join(', ')})`;
        prabhagArray.forEach((id, idx) => binds[`prabhag${idx}`] = id);
      }
    }

    const query = `
      SELECT 
          UserId,
          UserName,
          NVL(SUM(AssignToUser), 0) AS Assign,
          NVL(SUM(Pending), 0) AS Pending,
          NVL(SUM(Closed), 0) AS Closed,
          NVL(SUM(AssignToUser), 0) + NVL(SUM(Pending), 0) + NVL(SUM(Closed), 0) AS TOTAL
      FROM (
          SELECT 
              AD.num_user_userid AS UserId,
              AD.var_user_username AS UserName,
              0 AS AssignToUser,
              CASE WHEN var_complnt_currentstatus = 'WA' THEN 1 ELSE 0 END AS Pending,
              CASE WHEN var_complnt_currentstatus = 'CL' THEN 1 ELSE 0 END AS Closed
          FROM 
              admins.aoma_user_def AD
          LEFT JOIN 
              crm.aomcm_complaintdetn_def CD 
              ON AD.num_user_userid = CD.num_cmltdet_assgnuserid
          LEFT JOIN 
              crm.aomcm_complaintmast_def CM 
              ON CD.var_cmltdet_cmplno = CM.var_complnt_cmplno
          WHERE ${filters}
      )
      GROUP BY 
          UserId, UserName
      ORDER BY 
          UserName
    `;

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching complaint summary:", err);
    res.status(500).json({ message: "Internal Server Error", error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing DB connection:", closeErr);
      }
    }
  }
}

module.exports = fetchUserComplaintSummary;
