const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintSubtypes(req, res) {
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT var_complsubtype_subtupe, num_complsubtype_id 
      FROM crm.aomcm_complaintsubtype_def 
      WHERE num_complsubtype_compltypid = :complaintTypeId
    `;

    const result = await connection.execute(query, [1], { // Replace 1 with dynamic ID if needed
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching complaint subtypes:", err);
    res.status(500).json({ message: "Internal Server Error", error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing DB connection:", closeErr);
      }
    }
  }
}

module.exports = getComplaintSubtypes;
