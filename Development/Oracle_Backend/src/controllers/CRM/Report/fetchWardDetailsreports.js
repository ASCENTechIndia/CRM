const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchWardDetails(req, res) {
  const { orgId } = req.query; // assuming `orgId` is passed as a query parameter

  if (!orgId) {
    return res.status(400).json({ message: "Missing 'orgId'. It is required." });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT DISTINCT var_ward_name, num_ward_id
      FROM prop.aoms_ward_mas
      WHERE num_ward_ulbid = :orgId
    `;

    const binds = {
      orgId: orgId
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching ward details:", err);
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

module.exports = fetchWardDetails;
