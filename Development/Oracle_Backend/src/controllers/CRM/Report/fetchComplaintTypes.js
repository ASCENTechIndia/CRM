const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchComplaintTypes(req, res) {
  const { deptId,orgId } = req.query; // Assuming deptId is passed as a URL parameter

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
          var_complnttyp_type, 
          num_complnttyp_id
      FROM 
          crm.aomcm_complainttype_def
      WHERE 
          var_complnttyp_deptid = :deptId
          AND var_complnttyp_activeflag = 'Y'
          AND num_complainttype_ulbid = :orgId
      ORDER BY 
          var_complnttyp_type
    `;

    const binds = {
      deptId: deptId,  // Department ID from the request params
      orgId: orgId  // Organization ID from session
    };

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

module.exports = fetchComplaintTypes;
