const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getWards(req, res) {
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT var_ward_name, num_ward_id
      FROM prop.aoms_ward_mas
    `;

    const result = await connection.execute(query, [], {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching wards:", err);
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

module.exports = getWards;
