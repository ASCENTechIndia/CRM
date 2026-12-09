const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchFilteredDepartments(req, res) {
  const ulbid = req.query.ulbid; // e.g., "5"
  const deptConfigList = req.query.deptConfigList ? req.query.deptConfigList.split(',').map(Number) : [];

  if (!ulbid) {
    return res.status(400).json({ message: 'ulbid is required' });
  }

  let connection;

  try {
    connection = await getConnection();

    const hasDeptList = deptConfigList.length > 0;
    const deptPlaceholders = deptConfigList.map((_, idx) => `:dept${idx}`).join(', ');

    const sql = `
      SELECT deptname, deptid
      FROM prop.vw_deptconfig
      WHERE ulbid = :ulbid
        ${hasDeptList ? `AND deptid IN (${deptPlaceholders})` : ''}
      ORDER BY deptname
    `;

    // Create bind variables
    const binds = { ulbid };
    deptConfigList.forEach((val, idx) => {
      binds[`dept${idx}`] = val;
    });

    const result = await connection.execute(sql, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching departments:', err);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
  } finally {
    if (connection) {
      await connection.close();
    }
  }
}

module.exports = fetchFilteredDepartments;
