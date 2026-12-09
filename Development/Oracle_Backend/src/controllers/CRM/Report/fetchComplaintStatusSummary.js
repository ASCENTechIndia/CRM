const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchComplaintStatusSummary(req, res) {
  const { userDepId, orgId, dptConfig } = req.query;

  if (!orgId) {
    return res.status(400).json({ message: "Missing required parameter: orgId" });
  }

  let connection;

  try {
    connection = await getConnection();

    let query = `
      SELECT 
          deptid,
          deptename,
          deptmname,
          NVL(SUM(PendingForAuthori), 0) AS PendingForAuthori,
          NVL(SUM(Authorised), 0) AS Authorised,
          NVL(SUM(AssignToUser), 0) AS AssignToUser,
          NVL(SUM(Closed), 0) AS Closed,
          NVL(SUM(NVL(PendingForAuthori,0) + NVL(Authorised,0) + NVL(AssignToUser,0) + NVL(Closed,0)), 0) AS TOTAL
      FROM (
          SELECT 
              CM.num_complnt_deptid AS deptid,
              DC.deptname AS deptename,
              DC.dept_marname AS deptmname,
              CASE WHEN CM.var_complnt_currentstatus in('RO','PA') THEN 1 ELSE 0 END AS PendingForAuthori,
              CASE WHEN CM.var_complnt_currentstatus = 'UP' THEN 1 ELSE 0 END AS Authorised,
              CASE WHEN CM.var_complnt_currentstatus = 'WA' THEN 1 ELSE 0 END AS AssignToUser,
              CASE WHEN CM.var_complnt_currentstatus = 'CL' THEN 1 ELSE 0 END AS Closed
          FROM 
              crm.aomcm_complaintmast_def CM
          INNER JOIN 
              prop.vw_deptconfig DC 
              ON CM.num_complnt_deptid = DC.deptid 
              AND CM.num_complaintmast_ulbid = DC.ulbid
          WHERE 
              CM.num_complaintmast_ulbid = :orgId
              and var_complnt_reopenby is not null
    `;

    const binds = { orgId };

    // Optional department filter (if not admin)
    if (userDepId && userDepId !== '27') {
      query += ` AND CM.num_complnt_deptid = :userDepId`;
      binds.userDepId = parseInt(userDepId);
    }

    // Optional dptConfig list
    if (typeof dptConfig === 'string' && dptConfig.trim() !== '') {
      const dptArray = dptConfig.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
      if (dptArray.length > 0) {
        const dptBinds = dptArray.map((_, i) => `:dpt${i}`);
        query += ` AND CM.num_complnt_deptid IN (${dptBinds.join(', ')})`;
        dptArray.forEach((id, i) => binds[`dpt${i}`] = id);
      }
    }

    query += `
        )
      GROUP BY deptid, deptename, deptmname
      ORDER BY deptename
    `;

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching complaint status summary:", err);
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

module.exports = fetchComplaintStatusSummary;
