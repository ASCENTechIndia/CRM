const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getDepartmentsByULB(req, res) {
  const OrgId = req.query.OrgId;

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT
        deptname,
        deptid
      FROM prop.vw_deptconfig
      WHERE ulbid = :OrgId
      ORDER BY deptname
    `;

    const binds = { OrgId };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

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

module.exports = getDepartmentsByULB;
