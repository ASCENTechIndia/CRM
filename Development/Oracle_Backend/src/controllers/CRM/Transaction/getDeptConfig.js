const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database'); // Adjust path as needed

async function getDeptConfig(req, res) {
  const { ulbId, dptConfig } = req.query;

  if (!ulbId) {
    return res.status(400).json({ message: "Missing 'ulbId' in query." });
  }

  let connection;

  try {
    connection = await getConnection();

    let query = `SELECT deptname, deptid FROM prop.vw_deptconfig WHERE ulbid = :ulbId`;
    const binds = { ulbId };

    if (dptConfig && dptConfig.trim() !== "") {
      const deptIds = dptConfig.split(',').map(id => id.trim());
      const bindDeptKeys = deptIds.map((_, idx) => `:dept${idx}`).join(',');

      query += ` AND deptid IN (${bindDeptKeys})`;

      deptIds.forEach((id, idx) => {
        binds[`dept${idx}`] = id;
      });
    }

    query += ` ORDER BY deptname`;

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error('Error fetching department config:', err);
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

module.exports = getDeptConfig;
