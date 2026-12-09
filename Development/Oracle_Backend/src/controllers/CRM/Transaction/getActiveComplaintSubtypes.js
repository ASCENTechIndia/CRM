const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database'); // Adjust the path as needed

async function getActiveComplaintSubtypes(req, res) {
  const { ulbId } = req.query;

  if (!ulbId) {
    return res.status(400).json({ message: "Missing 'ulbId' in query." });
  }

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
        var_complsubtype_activeflag = 'Y' 
        AND num_complaintsubtype_ulbid = :ulbId 
      ORDER BY 
        var_complsubtype_subtupe
    `;

    const result = await connection.execute(query, { ulbId }, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching active complaint subtypes:", err);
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

module.exports = getActiveComplaintSubtypes;
