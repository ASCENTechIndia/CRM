const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchComplaintSubTypeStatusSummary(req, res) {
  const { deptId, deptComplaintTypeId, orgId } = req.query;

  // Validate inputs
  // if (!deptId || !deptComplaintTypeId || !orgId) {
  //   return res.status(400).json({
  //     message: "Missing required parameters: deptId, deptComplaintTypeId, or orgId"
  //   });
  // }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
          cmplsubtypid, 
          complaint_subtype, 
          NVL(SUM(PendingForAuthori), 0) AS PendingForAuthori, 
          NVL(SUM(authorised), 0) AS authorised, 
          NVL(SUM(assigntouser), 0) AS assigntouser, 
          NVL(SUM(Closed), 0) AS Closed, 
          NVL(SUM(PendingForAuthori + authorised + assigntouser + Closed), 0) AS TOTAL
      FROM (
          SELECT 
              CM.num_complnt_cmplsubtypid AS cmplsubtypid,
              ST.var_complsubtype_subtupe AS complaint_subtype,
              CASE WHEN CM.var_complnt_currentstatus = 'PA' THEN 1 ELSE 0 END AS PendingForAuthori,
              CASE WHEN CM.var_complnt_currentstatus = 'UP' THEN 1 ELSE 0 END AS authorised,
              CASE WHEN CM.var_complnt_currentstatus = 'WA' THEN 1 ELSE 0 END AS assigntouser,
              CASE WHEN CM.var_complnt_currentstatus = 'CL' THEN 1 ELSE 0 END AS Closed
          FROM 
              crm.aomcm_complaintmast_def CM
          INNER JOIN 
              PROP.vw_deptconfig DC 
              ON DC.deptid = CM.num_complnt_deptid AND DC.ulbid = CM.num_complaintmast_ulbid
          INNER JOIN 
              crm.aomcm_complainttype_def CT 
              ON CT.num_complnttyp_id = CM.num_complnt_cmplttypeid 
              AND CT.var_complnttyp_deptid = CM.num_complnt_deptid
          INNER JOIN 
              crm.aomcm_complaintsubtype_def ST 
              ON ST.num_complsubtype_id = CM.num_complnt_cmplsubtypid 
              AND ST.num_complsubtype_compltypid = CM.num_complnt_cmplttypeid
          WHERE 
              CM.num_complnt_deptid = :deptId
              AND CM.num_complnt_cmplttypeid = :deptComplaintTypeId
              AND CM.num_complaintmast_ulbid = :orgId
      ) 
      GROUP BY cmplsubtypid, complaint_subtype
      ORDER BY complaint_subtype
    `;

    const binds = {
      deptId,
      deptComplaintTypeId,
      orgId
    };

    console.log("Executing Query with binds:", binds);

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });
    console.log(result)
    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching complaint subtype summary:", err);
    res.status(500).json({
      message: "Internal Server Error",
      error: err.message
    });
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

module.exports = fetchComplaintSubTypeStatusSummary;

