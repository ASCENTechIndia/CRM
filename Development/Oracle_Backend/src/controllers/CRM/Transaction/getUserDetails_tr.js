const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getUserDetails(req, res) {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ message: 'Missing required parameter: userId' });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        a.num_user_userid AS userid,
        a.var_user_username AS username,
        a.var_user_mobno AS mobno,
        a.dat_user_validfrom AS validfrom,
        a.dat_user_validupto AS validupto,
        d.var_dept_engname AS deptid,
        g.var_desigantion_engname AS desgid
      FROM admins.aoma_user_def a
      LEFT OUTER JOIN admins.aoms_dept_mas d ON d.num_dept_id = a.num_user_deptid
      LEFT OUTER JOIN admins.aoms_desigantion_mas g ON g.num_desigantion_id = a.num_user_desgid
      WHERE a.num_user_userid = :userId
    `;

    const result = await connection.execute(
      query,
      { userId },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching user details:', err);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error('Error closing connection:', closeErr);
      }
    }
  }
}

module.exports = getUserDetails;
