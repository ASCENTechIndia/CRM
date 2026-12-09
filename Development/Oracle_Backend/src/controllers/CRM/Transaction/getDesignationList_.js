const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getDesignationList(req, res) {
  const { orgId, deptId } = req.query; // Or extract from req.session/org context
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT DISTINCT 
          desig_ename, 
          desig_id 
      FROM 
          prop.vw_desigconfig 
      INNER JOIN 
          admins.aoma_user_def 
          ON ulbid = num_user_ulbid 
          AND desig_id = num_user_desgid
      WHERE 
          ulbid = :orgId
          AND num_user_deptid = :deptId
      ORDER BY 
          desig_ename
    `;

    const result = await connection.execute(
      query,
      {
        orgId: parseInt(orgId),
        deptId: parseInt(deptId),
      },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Error fetching designation list:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error('Error closing DB connection:', err);
      }
    }
  }
}

module.exports = getDesignationList;
