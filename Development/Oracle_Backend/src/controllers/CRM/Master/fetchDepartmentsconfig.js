const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchDepartmentsconfig(req, res) {
  const { ulbId } = req.query;

  if (!ulbId || isNaN(ulbId)) {
    return res.status(400).json({ message: "Invalid or missing 'ulbId'. Must be a number." });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT deptname, deptid
      FROM prop.vw_deptconfig
      WHERE ulbid = :ulbId
      ORDER BY deptname
    `;

    const binds = {
      ulbId: Number(ulbId)
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching department config:", err);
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

module.exports = fetchDepartmentsconfig;
