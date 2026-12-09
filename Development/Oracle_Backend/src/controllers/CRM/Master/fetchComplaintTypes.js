const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchComplaintTypes(req, res) {
  const { ulbId, departmentId } = req.query;

  if (!ulbId || isNaN(ulbId)) {
    return res.status(400).json({ message: "Invalid or missing 'ulbId'. Must be a number." });
  }

  if (!departmentId || isNaN(departmentId)) {
    return res.status(400).json({ message: "Invalid or missing 'departmentId'. Must be a number." });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        cd.var_complnttyp_type, 
        cd.num_complnttyp_id
      FROM 
        crm.aomcm_complainttype_def cd
      INNER JOIN 
        crm.aomcm_complainttype_config cf
        ON cd.num_complnttyp_id = cf.var_complnttyp_typeid
      WHERE 
        cf.num_complainttype_ulbid = :ulbId
        AND cd.var_complnttyp_deptid = :departmentId
    `;

    const binds = {
      ulbId: Number(ulbId),
      departmentId: departmentId.toString()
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
