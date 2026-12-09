const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintTypes(req, res) {
  const OrgId = req.query.OrgId; // Replace this with session-based value if needed
  const DepartmentId = req.query.DepartmentId; // Or req.body.DepartmentId depending on how it's passed

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT
        cd.var_complnttyp_type,
        cd.num_complnttyp_id
      FROM crm.aomcm_complainttype_def cd
      INNER JOIN crm.aomcm_complainttype_config cf
        ON cf.var_complnttyp_typeid = cd.num_complnttyp_id
      WHERE cf.num_complainttype_ulbid = :OrgId
        AND cd.var_complnttyp_deptid = :DepartmentId
    `;

    const binds = {
      OrgId,
      DepartmentId
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error('Error fetching complaint types:', err);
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

module.exports = getComplaintTypes;
