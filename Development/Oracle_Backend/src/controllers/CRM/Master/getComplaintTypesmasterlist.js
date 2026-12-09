const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintTypesmasterlist(req, res) {
  const {deptId,ulbId} = req.query;
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        var_complnttyp_type, 
        num_complnttyp_id 
      FROM crm.aomcm_complainttype_def
      WHERE 
        var_complnttyp_deptid = :deptId
        AND var_complnttyp_activeflag = 'Y' 
        AND num_complainttype_ulbid = :ulbId
      ORDER BY 
        var_complnttyp_type
    `;

    const binds = { deptId, ulbId };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching complaint types:", err);
    res.status(500).json({ message: "Internal Server Error", error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Error closing DB connection:", err);
      }
    }
  }
}

module.exports = getComplaintTypesmasterlist;
