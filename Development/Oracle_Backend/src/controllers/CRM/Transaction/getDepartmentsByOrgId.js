const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getDepartmentsByOrgId(req, res) {
  const orgId = req.query.orgId; // Access OrgId from session

  if (!orgId) {
    return res.status(400).json({ message: 'OrgId is required.' });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        deptname,
        deptid
      FROM 
        prop.vw_deptconfig
      WHERE 
        ULBID = :orgId
      ORDER BY 
        deptname
    `;

    // Log query and parameters for debugging
    console.log('Executing query with parameters:', { orgId });

    const result = await connection.execute(
      query,
      { orgId },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (!result.rows || result.rows.length === 0) {
      return res.status(404).json({ message: 'No departments found for the given OrgId.' });
    }

    return res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching departments by OrgId:', err);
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

module.exports = getDepartmentsByOrgId;
