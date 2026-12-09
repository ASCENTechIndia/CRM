const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintStatusDetails(req, res) {
  const { complaintNo, ulbId } = req.query;

  const complStatus = 'AU';
  const complCurrentStatus = 'WA';

  if (!complaintNo || !ulbId) {
    return res.status(400).json({ message: "Missing 'complaintNo' or 'ulbId' in query." });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        a.var_complnt_currentstatus,
        b.var_cmltdet_srvclstatu,
        b.num_cmltdet_desgid,
        b.num_cmltdet_assgnuserid,
        b.dat_cmltdet_srvclasgdt
      FROM 
        crm.aomcm_complaintmast_def a
      INNER JOIN 
        crm.aomcm_complaintdetn_def b 
      ON 
        b.var_cmltdet_cmplno = a.var_complnt_cmplno
      WHERE 
        b.var_cmltdet_srvclstatu = :complStatus
        AND a.var_complnt_currentstatus = :complCurrentStatus
        AND a.var_complnt_cmplno = :complaintNo
        AND a.num_complaintmast_ulbid = :ulbId
    `;

    const binds = {
      complStatus,
      complCurrentStatus,
      complaintNo,
      ulbId
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "No matching complaint found." });
    }

    res.status(200).json(result.rows[0]);

  } catch (err) {
    console.error("Error fetching complaint status details:", err);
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

module.exports = getComplaintStatusDetails;
