const oracledb = require("oracledb");
const { getConnection } = require("../../../config/database");

async function getDesignationsByOrgAndDepts(req, res) {
  const { orgId, deptId, deptIds } = req.query;

  if (!orgId || (!deptId && !deptIds)) {
    return res.status(400).json({
      message: "Missing required query parameters: orgId and deptId(s)",
    });
  }

  let connection;

  try {
    connection = await getConnection();

    // Convert comma-separated deptIds to an array, if provided
    const departmentList = deptIds
      ? deptIds.split(",").map((id) => parseInt(id.trim(), 10))
      : deptId
      ? [parseInt(deptId, 10)]
      : [];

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
        AND num_user_deptid IN (${departmentList
          .map((_, i) => `:dept${i}`)
          .join(", ")})
      ORDER BY 
        desig_ename
    `;

    const binds = {
      orgId,
      ...departmentList.reduce((acc, val, i) => {
        acc[`dept${i}`] = val;
        return acc;
      }, {}),
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    res.status(200).json(result.rows || []);
  } catch (err) {
    console.error("Error fetching designations:", err);
    res.status(500).json({
      message: "Internal Server Error",
      error: err.message,
    });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing connection:", closeErr);
      }
    }
  }
}

module.exports = getDesignationsByOrgAndDepts;
