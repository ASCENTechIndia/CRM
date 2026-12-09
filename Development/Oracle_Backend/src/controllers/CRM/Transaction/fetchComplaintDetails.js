const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchComplaintDetails(req, res) {
  let connection;

  try {
    const complaintNo = req.query.complaintNo || req.body.complaintNo;

    if (!complaintNo) {
      return res.status(400).json({ message: "Missing complaint number" });
    }

    connection = await getConnection();

    const query = `
      SELECT 
        var_complnt_address AS address,
        num_complnt_prabhagid AS prabhagid
      FROM 
        crm.aomcm_complaintmast_def
      WHERE 
        var_complnt_cmplno = :complaintNo
    `;

    const result = await connection.execute(query, { complaintNo }, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    res.status(200).json(result.rows[0]);

  } catch (err) {
    console.error("Error fetching complaint details:", err);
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

module.exports = fetchComplaintDetails;
