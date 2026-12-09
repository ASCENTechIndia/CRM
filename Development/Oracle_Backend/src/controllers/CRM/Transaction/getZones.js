const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getZones(req, res) {
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT var_zone_name, num_zone_id
      FROM prop.aoms_zone_mas
    `;

    const result = await connection.execute(query, [], {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching zones:", err);
    res.status(500).json({ message: "Internal Server Error", error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing DB connection:", closeErr);
      }
    }
  }
}

module.exports = getZones;
