const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchComplaintSubTypes(req, res) {
  const { ulbId, complaintTypeId } = req.query;

  if (!ulbId || isNaN(ulbId)) {
    return res.status(400).json({ message: "Invalid or missing 'ulbId'. Must be a number." });
  }

  if (!complaintTypeId || isNaN(complaintTypeId)) {
    return res.status(400).json({ message: "Invalid or missing 'complaintTypeId'. Must be a number." });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        cd.var_complsubtype_subtupe, 
        cd.num_complsubtype_id 
      FROM 
        crm.aomcm_complaintsubtype_def cd  
      INNER JOIN 
        crm.aomcm_complaintsubtype_config cf 
        ON cd.num_complsubtype_id = cf.num_complsubtype_complsubtypid  
      WHERE 
        cf.num_complaintsubtype_ulbid = :ulbId
        AND cd.num_complsubtype_compltypid = :complaintTypeId
    `;

    const binds = {
      ulbId: Number(ulbId),
      complaintTypeId: Number(complaintTypeId)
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

module.exports = fetchComplaintSubTypes;
