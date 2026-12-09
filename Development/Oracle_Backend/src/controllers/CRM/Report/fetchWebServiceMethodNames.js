const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchWebServiceMethodNames(req, res) {
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT DISTINCT var_webservice_methodname
      FROM crm.aomcm_webservice_log
      ORDER BY var_webservice_methodname
    `;

    const result = await connection.execute(query, [], {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching web service method names:", err);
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

module.exports = fetchWebServiceMethodNames;
