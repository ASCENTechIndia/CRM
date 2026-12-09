const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintSubtypes(req, res) {
  const { ulbId, complaintTypeId } = req.query;

  if (!ulbId || !complaintTypeId) {
    return res.status(400).json({ error: "Missing required query parameters: ulbId, complaintTypeId" });
  }

  let connection;

  try {
    connection = await getConnection();
    
    const query = `
      SELECT 
        var_complsubtype_subtupe, 
        num_complsubtype_id 
      FROM crm.aomcm_complaintsubtype_def 
      WHERE num_complaintsubtype_ulbid = :ulbId 
        AND num_complsubtype_compltypid = :complaintTypeId
    `;

    const binds = {
      ulbId,
      complaintTypeId
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Error fetching complaint subtypes:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  } finally {
    if (connection) await connection.close();
  }
}

module.exports = getComplaintSubtypes;
