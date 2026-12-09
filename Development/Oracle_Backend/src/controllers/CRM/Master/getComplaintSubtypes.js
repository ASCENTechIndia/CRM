const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintSubtypes(req, res) {
  const {complaintTypeId,ulbId} =  req.query;
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        num_complsubtype_id, 
        var_complsubtype_subtupe 
      FROM crm.aomcm_complaintsubtype_def 
      WHERE 
        NUM_COMPLSUBTYPE_COMPLTYPID = :complaintTypeId 
        AND num_complaintsubtype_ulbid = :ulbId 
      ORDER BY 
        var_complsubtype_subtupe
    `;

    const binds = { complaintTypeId, ulbId };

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

module.exports = getComplaintSubtypes;
