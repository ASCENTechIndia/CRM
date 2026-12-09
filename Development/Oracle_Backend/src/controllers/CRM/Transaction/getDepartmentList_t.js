const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getDepartmentList(req, res) {
  const { orgId, deptIds } = req.query; // `deptIds` can be a comma-separated string (e.g., "1,2,3")
  let connection;

  try {
    connection = await getConnection();

    // Start query
    let query = `
      SELECT deptname, deptid 
      FROM prop.vw_deptconfig 
      WHERE ulbid = :orgId
    `;

    // Bind parameters
    const bindParams = { orgId };

    // If deptIds provided, add an IN clause
    if (deptIds) {
      const deptIdArray = deptIds.split(',').map(id => parseInt(id.trim())).filter(Number.isInteger);
      if (deptIdArray.length > 0) {
        // Generate bind variable names dynamically
        const bindKeys = deptIdArray.map((_, idx) => `:dept${idx}`);
        query += ` AND deptid IN (${bindKeys.join(',')})`;

        // Add deptId values to bindParams
        deptIdArray.forEach((id, idx) => {
          bindParams[`dept${idx}`] = id;
        });
      }
    }

    query += ' ORDER BY deptname';

    const result = await connection.execute(
      query,
      bindParams,
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching department list:', err);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error('Error closing DB connection:', closeErr);
      }
    }
  }
}

module.exports = getDepartmentList;
