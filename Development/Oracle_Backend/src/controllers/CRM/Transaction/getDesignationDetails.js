const oracledb = require("oracledb");
const { getConnection } = require("../../../config/database");

async function getDesignationDetails(req, res) {
  const { orgId, deptId } = req.query;

  // Validation
  if (!orgId || !deptId) {
    return res.status(400).json({
      message: "Missing required query parameters: orgId or deptId",
    });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        desig_ename, 
        desig_id
      FROM 
        prop.vw_desigconfig
      WHERE 
        ulbid = :orgId
        AND dept_id = :deptId
      ORDER BY 
        desig_ename
    `;

    const binds = {
      orgId,
      deptId,
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    res.status(200).json(result.rows || []);
  } catch (err) {
    console.error("Error fetching designation details:", err);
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

module.exports = getDesignationDetails;
