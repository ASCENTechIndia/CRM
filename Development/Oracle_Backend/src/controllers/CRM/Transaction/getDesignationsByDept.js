const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getDesignationsByDept(req, res) {
  const OrgId = req.query.OrgId;
  const DepartmentId = req.query.DepartmentId;

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT
        var_desigantion_engname,
        num_desigantion_id
      FROM admins.aoms_desigantion_mas
      WHERE num_desigantion_ulbid = :OrgId
        AND num_dept_id = :DepartmentId
    `;

    const binds = {
      OrgId,
      DepartmentId
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error('Error fetching designation list:', err);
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

module.exports = getDesignationsByDept;
