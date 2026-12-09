const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database'); // Adjust the path as needed

async function getComplaintTypes(req, res) {
  const { ulbId } = req.query;

  if (!ulbId) {
    return res.status(400).json({ message: "Missing 'ulbId' in query." });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        var_complnttyp_type, 
        num_complnttyp_id 
      FROM 
        crm.aomcm_complainttype_def 
      WHERE 
        num_complainttype_ulbid = :ulbId 
      ORDER BY 
        var_complnttyp_type
    `;

    const result = await connection.execute(query, { ulbId }, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching complaint types:", err);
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

module.exports = getComplaintTypes;
