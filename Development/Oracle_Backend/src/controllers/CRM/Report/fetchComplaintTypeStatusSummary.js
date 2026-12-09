const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchComplaintTypeStatusSummary(req, res) {
  const { deptId, orgId, dptConfig } = req.query;

//   if (!deptId || !orgId) {
//     return res.status(400).json({ message: "Missing required parameters: deptId or orgId" });
//   }

  let connection;

  try {
    connection = await getConnection();

    let query = `
      SELECT 
          cmplttypeid,
          complaint_type,
          NVL(SUM(PendingForAuthori), 0) AS PendingForAuthori,
          NVL(SUM(authorised), 0) AS authorised,
          NVL(SUM(assigntouser), 0) AS assigntouser,
          NVL(SUM(Closed), 0) AS Closed,
          NVL(SUM(NVL(PendingForAuthori, 0) + NVL(authorised, 0) + NVL(assigntouser, 0) + NVL(Closed, 0)), 0) AS TOTAL
      FROM (
          SELECT 
              CM.num_complnt_cmplttypeid AS cmplttypeid,
              CT.var_complnttyp_type AS complaint_type,
              CASE WHEN CM.var_complnt_currentstatus = 'PA' THEN 1 ELSE 0 END AS PendingForAuthori,
              CASE WHEN CM.var_complnt_currentstatus = 'UP' THEN 1 ELSE 0 END AS authorised,
              CASE WHEN CM.var_complnt_currentstatus = 'WA' THEN 1 ELSE 0 END AS assigntouser,
              CASE WHEN CM.var_complnt_currentstatus = 'CL' THEN 1 ELSE 0 END AS Closed
          FROM 
              crm.aomcm_complaintmast_def CM
          INNER JOIN 
              PROP.vw_deptconfig DC ON DC.deptid = CM.num_complnt_deptid AND DC.ulbid = CM.num_complaintmast_ulbid
          INNER JOIN 
              crm.aomcm_complainttype_def CT 
              ON CT.num_complnttyp_id = CM.num_complnt_cmplttypeid 
              AND CT.var_complnttyp_deptid = CM.num_complnt_deptid
          WHERE 
              CM.num_complnt_deptid = :deptId
              AND CM.num_complaintmast_ulbid = :orgId
    `;

    const binds = { deptId: parseInt(deptId), orgId };

    // Optional department list from dptConfig
    if (typeof dptConfig === 'string' && dptConfig.trim() !== '') {
      const dptArray = dptConfig
        .split(',')
        .map(id => parseInt(id.trim()))
        .filter(id => !isNaN(id));

      if (dptArray.length > 0) {
        const placeholders = dptArray.map((_, i) => `:dpt${i}`);
        query += ` AND CM.num_complnt_deptid IN (${placeholders.join(', ')})`;
        dptArray.forEach((id, i) => binds[`dpt${i}`] = id);
      }
    }

    query += `
        )
      GROUP BY cmplttypeid, complaint_type
      ORDER BY complaint_type
    `;

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching complaint type summary:", err);
    res.status(500).json({ message: "Internal Server Error", error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing connection:", closeErr);
      }
    }
  }
}

module.exports = fetchComplaintTypeStatusSummary;
