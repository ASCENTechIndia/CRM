const oracledb = require('oracledb');
const { getConnection } = require('../../config/database');

async function fetchUserDepartments(req, res) {
  const { userId, ulbId } = req.query;

  if (!userId || !ulbId) {
    return res.status(400).json({ message: "Missing 'userId' or 'ulbId'" });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        RTRIM(LISTAGG(num_crmuserdept_deptid || ',', '') WITHIN GROUP (ORDER BY num_crmuserdept_deptid), ',') AS dept
      FROM 
        crm.aomcm_crmuserdept_det
      WHERE 
        var_crmuserdept_userid = :userId 
        AND num_crmuserdept_ulbid = :ulbId
    `;

    const binds = { userId, ulbId };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows[0]);

  } catch (err) {
    console.error("Error fetching user departments:", err);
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

module.exports = fetchUserDepartments;
