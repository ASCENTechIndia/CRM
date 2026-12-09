const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchSourceMaster(req, res) {
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        var_sourcemst_source, 
        var_sourcemst_code
      FROM 
        CRM.aomcm_source_mst
    `;

    const result = await connection.execute(query, {}, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching source master data:", err);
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

module.exports = fetchSourceMaster;
