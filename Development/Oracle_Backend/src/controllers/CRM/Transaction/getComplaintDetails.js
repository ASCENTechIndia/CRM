const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintDetails(req, res) {
  let connection;

  try {
    const { CompNo, OrgId } = req.query;  // Assuming you pass CompNo and OrgId as route parameters
    
    connection = await getConnection();

    const query = `
      SELECT var_complnt_address AS address, num_complnt_prabhagid AS prabhagid
      FROM crm.aomcm_complaintmast_def
      WHERE var_complnt_cmplno = :CompNo
        AND num_complaintmast_ulbid = :OrgId
    `;

    const result = await connection.execute(query, { CompNo, OrgId }, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching complaint details:", err);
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

module.exports = getComplaintDetails;
