const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database'); // Adjust path as needed

async function getComplaintAddress(req, res) {
  const { cmplno, ulbId } = req.query;

  if (!cmplno || !ulbId) {
    return res.status(400).json({ message: "Missing 'cmplno' or 'ulbId' in query." });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT var_complnt_address AS address 
      FROM crm.aomcm_complaintmast_def 
      WHERE var_complnt_cmplno = :cmplno 
        AND num_complaintmast_ulbid = :ulbId
    `;

    const binds = { cmplno, ulbId };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Complaint not found." });
    }

    res.status(200).json(result.rows[0]);

  } catch (err) {
    console.error("Error fetching complaint address:", err);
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

module.exports = getComplaintAddress;
