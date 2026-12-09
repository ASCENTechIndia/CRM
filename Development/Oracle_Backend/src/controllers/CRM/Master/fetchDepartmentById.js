const oracledb = require('oracledb');
const { getConnection } = require('../../../../src/config/database');

async function fetchDepartmentById(req, res) {
  const { deptMastId } = req.query;

  if (!deptMastId || isNaN(deptMastId)) {
    return res.status(400).json({ message: "Invalid or missing 'deptMastId'. It must be a number." });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        NUM_DEPT_ID, 
        VAR_DEPT_NAME, 
        VAR_DEPT_MNAME, 
        VAR_DEPT_CRMACTIVE, 
        VAR_DEPT_SHORTNAME, 
        NUM_DEPT_CRMORDERNO, 
        NUM_DEPT_LASTUSERNO
      FROM 
        admins.aoma_department_def
      WHERE 
        NUM_DEPT_ID = :deptMastId
    `;

    const binds = {
      deptMastId: Number(deptMastId) // Ensure it’s treated as a number
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Department not found." });
    }

    res.status(200).json(result.rows[0]); // Only one department expected

  } catch (err) {
    console.error("Error fetching department:", err);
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

module.exports = fetchDepartmentById;
