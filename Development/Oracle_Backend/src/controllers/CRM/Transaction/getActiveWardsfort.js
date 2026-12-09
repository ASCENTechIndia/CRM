const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getActiveWards(req, res) {
  const OrgId = req.query.OrgId; // Expecting this as query parameter

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT DISTINCT
        var_ward_name,
        num_ward_id
      FROM prop.aoms_ward_mas
      WHERE num_ward_ulbid = :OrgId
        AND var_ward_activeflag = 'Y'
    `;

    const binds = { OrgId };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error('Error fetching active wards:', err);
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

module.exports = getActiveWards;
