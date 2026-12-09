const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintTypes(req, res) {
  const ulbId = req.query.ulbId; // Expected as a string, e.g., '2023' or empty

  let connection;

  try {
    connection = await getConnection();

    let query = `
      SELECT
        num_complnttyp_id AS complnttyp_id,
        var_complnttyp_type AS complnttyp_type,
        'N' AS previousstatus,
        'N' AS currentstatus
      FROM crm.aomcm_complainttype_def
      WHERE 1=1
    `;

    const binds = {};

    if (ulbId && ulbId !== '') {
      query += ` AND num_complainttype_ulbid = :ulbId`;
      binds.ulbId = ulbId;
    }

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error('Error fetching complaint types:', err);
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

module.exports = getComplaintTypes;
