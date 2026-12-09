const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getDesignationList(req, res) {
  const { orgId, deptId } = req.query; // orgId and deptId expected in query parameters
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
          desig_ename,
          desig_id
      FROM 
          crm.vw_desigconfig_new
      WHERE 
          ulbid = :orgId
          AND num_deptuser_deptid = :deptId
      ORDER BY 
          desig_ename
    `;

    const binds = {
      orgId: orgId,
      deptId: deptId
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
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

module.exports = getDesignationList;
