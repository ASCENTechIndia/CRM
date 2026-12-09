const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function test(req, res) {
  const { ulbId, userId } = req.query; // also expecting userId

  if (!ulbId || isNaN(ulbId)) {
    return res.status(400).json({ message: "Invalid or missing 'ulbId'. It must be a number." });
  }

  if (!userId) {
    return res.status(400).json({ message: "Missing 'userId'." });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        RTRIM(LISTAGG(num_crmuserdept_deptid, ',') WITHIN GROUP (ORDER BY num_crmuserdept_deptid)) AS dept
      FROM 
        CRM.aomcm_crmuserdept_det
      WHERE 
        var_crmuserdept_userid = :userId 
        AND num_crmuserdept_ulbid = :ulbId
    `;

    const binds = {
      userId: userId,
      ulbId: Number(ulbId)
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching data:", err);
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

module.exports = test;
