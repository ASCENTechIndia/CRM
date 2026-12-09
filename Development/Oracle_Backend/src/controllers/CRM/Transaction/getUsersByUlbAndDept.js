const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getUsersByUlbAndDept(req, res) {
  const { ulbid, deptid } = req.query;

  if (!ulbid || !deptid) {
    return res.status(400).json({ message: 'ulbid and deptid are required' });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT DISTINCT 
        num_user_userid AS userid, 
        var_user_username AS username,  
        var_user_mobno AS mobno, 
        desigantion_name AS desg 
      FROM admins.aoma_user_def a  
      LEFT JOIN prop.vw_desigantionconfig 
        ON desigantion_id = num_user_desgid 
        AND desig_ulbid = num_user_desgid 
      WHERE num_user_ulbid = :ulbid 
        AND num_user_deptid = :deptid 
      ORDER BY num_user_userid
    `;

    const result = await connection.execute(
      query,
      { ulbid, deptid },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching user data:', err);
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

module.exports = getUsersByUlbAndDept;
