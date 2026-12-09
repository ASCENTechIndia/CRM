const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getLatestServiceStatus(req, res) {
  const { complaintNo, ulbId } = req.query;

  const serviceStatusPD = 'PD';
  const serviceStatusCL = 'CL';
  const currentStatus = 'WA';

  if (!complaintNo || !ulbId) {
    return res.status(400).json({ message: "Missing 'complaintNo' or 'ulbId' in query." });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        var_complnt_currentstatus,
        num_cmltdet_desgid,
        num_cmltdet_assgnuserid,
        dat_cmltdet_srvclasgdt,
        var_cmltdet_srvclstatu
      FROM (
        SELECT * FROM (
          SELECT 
            a.var_complnt_currentstatus,
            b.num_cmltdet_desgid,
            b.num_cmltdet_assgnuserid,
            b.dat_cmltdet_srvclasgdt,
            b.var_cmltdet_srvclstatu
          FROM 
            crm.aomcm_complaintmast_def a
          INNER JOIN 
            crm.aomcm_complaintdetn_def b 
          ON 
            b.var_cmltdet_cmplno = a.var_complnt_cmplno
          WHERE 
            a.var_complnt_currentstatus = :currentStatus
            AND a.var_complnt_cmplno = :complaintNo
            AND a.num_complaintmast_ulbid = :ulbId
          ORDER BY 
            b.dat_cmltdet_insdate DESC
        ) 
        WHERE ROWNUM = 1
      ) 
      WHERE var_cmltdet_srvclstatu IN (:statusPD, :statusCL)
    `;

    const binds = {
      currentStatus,
      complaintNo,
      ulbId,
      statusPD: serviceStatusPD,
      statusCL: serviceStatusCL
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "No service status found for given complaint." });
    }

    res.status(200).json(result.rows[0]);

  } catch (err) {
    console.error("Error fetching service status:", err);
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

module.exports = getLatestServiceStatus;
