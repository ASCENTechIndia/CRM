const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchComplaintSubtypes(req, res) {
  const { compTypeId,orgId } = req.query;  // Assuming CompTypeId is passed as a URL parameter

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
          num_complaintsubtype_ulbid = :orgId
          AND num_complsubtype_compltypid = :compTypeId
      ORDER BY 
          var_complsubtype_subtupe
    `;

    const binds = {
      orgId: orgId,  // Assuming OrgId is stored in session
      compTypeId: compTypeId
    };

    const result = await connection.execute(query, binds, {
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

module.exports = fetchComplaintSubtypes;
