const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchComplaintStatus(req, res) {
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
          var_compltsts_name,
          var_compltsts_statuscode
      FROM 
          crm.aomcm_complaintstatus_def
      WHERE 
          var_compltsts_statuscode <> 'PA'
      ORDER BY 
          var_compltsts_name
    `;

    const result = await connection.execute(query, {}, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching complaint status:", err);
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

module.exports = fetchComplaintStatus;
