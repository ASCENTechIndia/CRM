const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchLatestComplaintStatus(req, res) {
  let connection;

  try {
    const complaintNo = req.query.complaintNo || req.params.complaintNo || null;
    const serviceStatusPD = req.query.serviceStatusPD || null;
    const serviceStatusCL = req.query.serviceStatusCL || null;

    connection = await getConnection();

    const query = `
      SELECT var_complnt_currentstatus,
             num_cmltdet_desgid,
             num_cmltdet_assgnuserid,
             dat_cmltdet_srvclasgdt,
             var_cmltdet_srvclstatu
      FROM (
        SELECT *
        FROM (
          SELECT a.var_complnt_currentstatus,
                 b.num_cmltdet_desgid,
                 b.num_cmltdet_assgnuserid,
                 b.dat_cmltdet_srvclasgdt,
                 b.var_cmltdet_srvclstatu   
          FROM crm.aomcm_complaintmast_def a
          INNER JOIN crm.aomcm_complaintdetn_def b
            ON b.var_cmltdet_cmplno = a.var_complnt_cmplno
          WHERE a.var_complnt_currentstatus = 'WA'
            AND (:complaintNo IS NULL OR a.var_complnt_cmplno = :complaintNo)
          ORDER BY b.dat_cmltdet_insdate DESC
        )
        WHERE ROWNUM = 1
      )
      WHERE (:serviceStatusPD IS NULL OR var_cmltdet_srvclstatu = :serviceStatusPD)
         OR (:serviceStatusCL IS NULL OR var_cmltdet_srvclstatu = :serviceStatusCL)
    `;

    const result = await connection.execute(query, {
      complaintNo,
      serviceStatusPD,
      serviceStatusCL
    }, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching complaint latest status:", err);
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

module.exports = fetchLatestComplaintStatus;
