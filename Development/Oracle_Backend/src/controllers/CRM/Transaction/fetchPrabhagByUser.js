const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchPrabhagByUser(req, res) {
  let connection;

  try {
    const userId = req.query.userId; // Accept from URL or body

    if (!userId) {
      return res.status(400).json({ message: "Missing userId" });
    }

    connection = await getConnection();

    const query = `
      SELECT 
        var_prabhag_name AS prabhag_name,
        num_prabhag_id AS prabhag_id
      FROM 
        crm.aomcm_prabhag_mas
      INNER JOIN 
        crm.aomcm_crmuserward_det 
      ON 
        num_prabhag_id = num_crmuserward_wardid
      WHERE 
        var_crmuserward_userid = :userId
    `;

    const result = await connection.execute(query, { userId }, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching prabhag by user:", err);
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

module.exports = fetchPrabhagByUser;
