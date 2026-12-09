const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getDepartmentsWithComplaintSubtypes(req, res) {
  const OrgId = req.query.OrgId;
  const dptConfig = req.query.dptConfig; // comma-separated string like "101,102,103"

  let connection;

  try {
    connection = await getConnection();

    let query = `
      SELECT DISTINCT
        deptname AS deptname,
        deptid AS deptid
      FROM crm.aomcm_complainttype_def
      INNER JOIN prop.vw_deptconfig
        ON deptid = var_complnttyp_deptid
      WHERE num_complnttyp_id IN (
        SELECT num_complsubtype_compltypid
        FROM crm.aomcm_complaintsubtype_def
      )
      AND ulbid = :OrgId
    `;

    const binds = { OrgId };

    if (dptConfig && dptConfig.trim() !== '') {
      const deptIds = dptConfig.split(',').map(id => parseInt(id.trim()));
      const deptPlaceholders = deptIds.map((_, idx) => `:dept${idx}`).join(', ');
      query += ` AND deptid IN (${deptPlaceholders})`;

      deptIds.forEach((id, idx) => {
        binds[`dept${idx}`] = id;
      });
    }

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error('Error fetching departments with complaint subtypes:', err);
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

module.exports = getDepartmentsWithComplaintSubtypes;
