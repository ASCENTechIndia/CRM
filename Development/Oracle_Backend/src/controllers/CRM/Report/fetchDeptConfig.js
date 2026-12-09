const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchDeptConfig(req, res) {
  let connection;

  try {
    const orgId = req.query?.orgId;
    let dptConfig = req.query?.dptConfig;

    if (!orgId) {
      return res.status(400).json({ message: "Missing orgId" });
    }

    // Convert to array if provided and string
    if (typeof dptConfig === 'string') {
      try {
        dptConfig = JSON.parse(dptConfig);
      } catch {
        dptConfig = dptConfig.split(',').map(item => item.trim()).filter(Boolean);
      }
    }

    // If it's undefined/null or not an array, treat as no filter
    const hasFilter = Array.isArray(dptConfig) && dptConfig.length > 0;

    connection = await getConnection();

    let query = `
      SELECT deptname, deptid 
      FROM prop.vw_deptconfig 
      WHERE ULBID = :ulbId
    `;
    const bindParams = { ulbId: orgId };

    // If filtering is needed
    if (hasFilter) {
      const placeholders = dptConfig.map((_, i) => `:dpt${i}`).join(', ');
      query += ` AND deptid IN (${placeholders})`;
      Object.assign(bindParams, Object.fromEntries(dptConfig.map((id, i) => [`dpt${i}`, id])));
    }

    const result = await connection.execute(query, bindParams, {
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

module.exports = fetchDeptConfig;
