const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getDesignationList_t(req, res) {
  const { orgId, deptIds } = req.query;

  let connection;

  try {
    connection = await getConnection();

    const deptIdList = deptIds
      ? deptIds.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id))
      : [];

    let query = `
      SELECT DISTINCT 
          desig_ename,
          desig_id
      FROM 
          crm.vw_desigconfig_new
      INNER JOIN 
          admins.aoma_user_def 
          ON ulbid = num_user_ulbid 
          AND desig_id = num_user_desgid
      WHERE 
          ulbid = :orgId
    `;

    const binds = { orgId };

    if (deptIdList.length > 0) {
      const deptPlaceholders = deptIdList.map((_, i) => `:dept${i}`).join(', ');
      query += ` AND num_deptuser_deptid IN (${deptPlaceholders})`;

      deptIdList.forEach((id, index) => {
        binds[`dept${index}`] = id;
      });
    }

    query += ` ORDER BY desig_ename`;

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

module.exports = getDesignationList_t;
