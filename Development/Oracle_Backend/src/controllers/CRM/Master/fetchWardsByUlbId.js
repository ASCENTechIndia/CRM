const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchWardsByUlbId(req, res) {
  const { ulbId } = req.query;

  if (!ulbId || isNaN(ulbId)) {
    return res.status(400).json({ message: "Invalid or missing 'ulbId'. It must be a number." });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT DISTINCT 
        var_ward_name, 
        num_ward_id
      FROM 
        prop.aoms_ward_mas
      WHERE 
        num_ward_ulbid = :ulbId
        AND var_ward_activeflag = 'Y'
    `;

    const binds = {
      ulbId: Number(ulbId) // Ensure it's treated as a number
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching ward data:", err);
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

module.exports = fetchWardsByUlbId;
