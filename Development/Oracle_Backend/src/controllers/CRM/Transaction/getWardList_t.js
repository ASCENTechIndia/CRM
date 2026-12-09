const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getWardList(req, res) {
  const { orgId } = req.query; // assuming you're passing orgId via query params
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT DISTINCT var_ward_name AS wardName,
                      num_ward_id AS wardId
      FROM prop.aoms_ward_mas
      WHERE num_ward_ulbid = :orgId
        AND var_ward_activeflag = 'Y'
    `;

    const result = await connection.execute(
      query,
      { orgId }, // bind variable
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching ward list:', err);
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

module.exports = getWardList;
