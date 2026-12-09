const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getUsersByDeptAndDesig(req, res) {
  const OrgId = req.query.OrgId;
  const DepartmentId = req.query.DepartmentId;
  const DesignationId = req.query.DesignationId;

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT
        num_user_userid AS user_username,
        num_user_userid AS userid
      FROM admins.aoma_user_def
      WHERE num_user_ulbid = :OrgId
        AND num_user_deptid = :DepartmentId
        AND num_user_desgid = :DesignationId
    `;

    const binds = {
      OrgId,
      DepartmentId,
      DesignationId
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error('Error fetching user list:', err);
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

module.exports = getUsersByDeptAndDesig;
