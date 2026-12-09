const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintTypeConfig(req, res) {
  const ulbId = req.query.ulbId; // Expected as a string, e.g., '0' or '2023'

  let connection;

  try {
    connection = await getConnection();

    let query = `
      SELECT
        num_complnttyp_id,
        var_complnttyp_typeid AS ComplaintConfId,
        num_complainttype_ulbid
      FROM crm.aomcm_complainttype_config
      WHERE 1=1
    `;

    const binds = {};

    if (ulbId && ulbId !== '0') {
      query += ` AND num_complainttype_ulbid = :ulbId`;
      binds.ulbId = ulbId;
    }

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error('Error fetching complaint type config:', err);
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

module.exports = getComplaintTypeConfig;
