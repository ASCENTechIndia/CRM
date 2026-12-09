const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getUserMenu(req, res) {
  const userId = req.body.userId || req.query.userId;      // from request (adjust as needed)
  const deptId = req.body.deptId || req.query.deptId;      // from request (adjust as needed)

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT num_menumaster_menuid,
             var_menumaster_pagetitle,
             var_menumaster_type,
             num_menuuser_menuid AS menuid
      FROM admins.aoma_menumaster_def
      LEFT OUTER JOIN admins.aoma_menuuser_def
        ON num_menumaster_menuid = num_menuuser_menuid
       AND var_menuuser_userid = :userId
      WHERE num_menumaster_parentmenuid <> 0
        AND num_menumaster_deptid = :deptId
      ORDER BY var_menumaster_pagetitle
    `;

    const result = await connection.execute(
      query,
      { userId, deptId: parseInt(deptId) },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching menu:', err);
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

module.exports = getUserMenu;
