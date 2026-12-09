const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchComplaintSubtypes(req, res) {
  const { compTypeId, ulbId } = req.query;

  if (!compTypeId || !ulbId) {
    return res.status(400).json({ message: "Missing 'compTypeId' or 'ulbId'" });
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
        num_complsubtype_compltypid = :compTypeId 
        AND num_complaintsubtype_ulbid = :ulbId 
      ORDER BY 
        var_complsubtype_subtupe
    `;

    const binds = {
      compTypeId: parseInt(compTypeId),
      ulbId: parseInt(ulbId)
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
      } catch (closeErr) {
        console.error("Error closing DB connection:", closeErr);
      }
    }
  }
}

module.exports = fetchComplaintSubtypes;
