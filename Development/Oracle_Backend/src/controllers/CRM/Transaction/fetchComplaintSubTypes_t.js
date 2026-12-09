const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchComplaintSubTypes(req, res) {
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        var_complsubtype_subtupe, 
        num_complsubtype_id 
      FROM 
        crm.aomcm_complaintsubtype_def  
      WHERE 
        1 = 1 
      ORDER BY 
        var_complsubtype_subtupe
    `;

    const result = await connection.execute(query, [], {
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
      } catch (err) {
        console.error("Error closing DB connection:", err);
      }
    }
  }
}

module.exports = fetchComplaintSubTypes;
