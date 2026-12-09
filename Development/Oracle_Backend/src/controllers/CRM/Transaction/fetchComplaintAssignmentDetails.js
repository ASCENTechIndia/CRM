const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchComplaintAssignmentDetails(req, res) {
  let connection;

  try {
    const complaintNo = req.query.complaintNo || req.params.complaintNo;
    const currentStatus = req.query.currentStatus || req.params.currentStatus;

    if (!complaintNo && !currentStatus) {
      return res.status(400).json({ message: "At least one of complaintNo or currentStatus is required" });
    }

    connection = await getConnection();

    let query = `
      SELECT 
        a.var_complnt_currentstatus,
        var_complnt_currentstatus,
        num_cmltdet_desgid,
        num_cmltdet_assgnuserid,
        dat_cmltdet_srvclasgdt
      FROM 
        crm.aomcm_complaintmast_def a
      INNER JOIN 
        crm.aomcm_complaintdetn_def b 
        ON b.var_cmltdet_cmplno = a.var_complnt_cmplno 
      WHERE 1=1
    `;

    const binds = {};

    if (complaintNo) {
      query += ` AND a.var_complnt_cmplno = :complaintNo`;
      binds.complaintNo = complaintNo;
    }

    if (currentStatus) {
      query += ` AND a.var_complnt_currentstatus = :currentStatus`;
      binds.currentStatus = currentStatus;
    }

    query += ` ORDER BY b.dat_cmltdet_insdate DESC`;

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching complaint assignment details:", err);
    res.status(500).json({ message: "Internal Server Error", error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Error closing DB connection:", err);
      }
    }
  }
}

module.exports = fetchComplaintAssignmentDetails;
