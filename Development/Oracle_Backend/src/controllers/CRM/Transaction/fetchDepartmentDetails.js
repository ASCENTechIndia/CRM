const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchDepartmentDetails(req, res) {
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        var_dept_departmentnm,
        num_dept_companyid
      FROM 
        crm.aomcm_department_def
    `;

    const result = await connection.execute(query, [], {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching department details:", err);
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

module.exports = fetchDepartmentDetails;
