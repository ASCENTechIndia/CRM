const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getUserListByDepartment(req, res) {
  const { departmentId,orgId } = req.query;
  
//   if (!orgId || !departmentId) {
//     return res.status(400).json({ message: 'OrgId and departmentId are required.' });
//   }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        a.num_user_userid,
        a.var_user_username,
        a.var_user_mobno,
        b.var_desigantion_engname AS var_desg_name
      FROM 
        admins.aoma_user_def a
      INNER JOIN 
        admins.aoms_desigantion_mas b
        ON a.num_user_desgid = b.num_desigantion_id
      WHERE 
        a.num_user_ulbid = :orgId
        AND a.num_user_deptid = :departmentId
      ORDER BY 
        a.num_user_userid
    `;

    // Log query and parameters for debugging
    console.log('Executing query with parameters:', { orgId, departmentId });

    const result = await connection.execute(
      query,
      { orgId, departmentId },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (!result.rows || result.rows.length === 0) {
      return res.status(404).json({ message: 'No users found for the given department.' });
    }

    return res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching user list by department:', err);
    return res.status(500).json({ message: 'Internal Server Error', error: err.message });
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

module.exports = getUserListByDepartment;
