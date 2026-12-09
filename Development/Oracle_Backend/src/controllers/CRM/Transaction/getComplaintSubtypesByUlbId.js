const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

const getComplaintSubtypes = async (req, res) => {
  let connection;

  try {
    const { ulbId, typeId } = req.query;

    if (!ulbId || !typeId) {
      return res.status(400).json({ success: false, message: 'ulbId and typeId are required query parameters.' });
    }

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
          AND cd.num_complsubtype_compltypid = :typeId
    `;

    const bindParams = {
      ulbId: parseInt(ulbId),
      typeId: parseInt(typeId)
    };

    const result = await connection.execute(query, bindParams, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Error fetching complaint subtypes:', err);
    res.status(500).json({ success: false, message: 'Internal Server Error', error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error('Error closing connection:', closeErr);
      }
    }
  }
};

module.exports = getComplaintSubtypes