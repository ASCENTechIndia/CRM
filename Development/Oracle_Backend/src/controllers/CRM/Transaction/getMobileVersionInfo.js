const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getMobileVersionInfo(req, res) {
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        var_mobversionup_version AS version,
        var_versionup_active AS active,
        var_versionup_insby AS insby,
        dat_versionup_insdate AS insdate
      FROM crm.aomcm_mobVersionUp_det
      ORDER BY dat_versionup_insdate DESC
    `;

    const result = await connection.execute(query, [], {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching mobile version info:', err);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error('Error closing connection:', closeErr);
      }
    }
  }
}

module.exports = getMobileVersionInfo;
