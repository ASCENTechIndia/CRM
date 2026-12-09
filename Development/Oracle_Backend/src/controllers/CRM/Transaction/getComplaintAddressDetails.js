const oracledb = require("oracledb");
const { getConnection } = require("../../../config/database");
 
async function getComplaintAddress(req, res) {
  const { ulbId, complaintNo } = req.query;
 
  // Validate input
  if (!ulbId || !complaintNo) {
    return res.status(400).json({
      message: "Missing required query parameters: ulbId and complaintNo",
    });
  }
 
  let connection;
 
  try {
    connection = await getConnection();
 
    const query = `
      SELECT
        REGEXP_REPLACE(var_complnt_address, '[^a-zA-Z0-9 ]', ' ') AS address,
        num_complnt_prabhagid AS prabhagid
      FROM
        crm.aomcm_complaintmast_def
      WHERE
        num_complaintmast_ulbid = :ulbId
        AND var_complnt_cmplno = :complaintNo
    `;
 
    const binds = { ulbId, complaintNo };
 
    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });
 
    res.status(200).json(result.rows[0] || {});
  } catch (err) {
    console.error("Error fetching complaint address:", err);
    res.status(500).json({
      message: "Internal Server Error",
      error: err.message,
    });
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
 
module.exports = getComplaintAddress;