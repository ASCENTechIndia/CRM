const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintStatusList(req, res) {
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT var_compltsts_name, var_compltsts_statuscode
      FROM crm.aomcm_complaintstatus_def
      WHERE var_compltsts_statuscode <> :excludedCode
      ORDER BY var_compltsts_name
    `;

    const result = await connection.execute(
      query,
      { excludedCode: 'PA' },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.status(200).json(result.rows);

  } catch (err) {
    console.error('Error fetching complaint status list:', err);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error('Error closing DB connection:', closeErr);
      }
    }
  }
}

module.exports = getComplaintStatusList;
