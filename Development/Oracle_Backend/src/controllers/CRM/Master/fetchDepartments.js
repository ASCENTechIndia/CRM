const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchDepartments(req, res) {
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        var_dept_name, 
        num_dept_id, 
        VAR_DEPT_SHORTNAME
      FROM 
        admins.aoma_department_def
    `;
    // ORDER BY num_dept_crmordernoac

    const result = await connection.execute(query, {}, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching departments:", err);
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

module.exports = fetchDepartments;
