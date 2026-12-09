const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintSubTypes(req, res) {
  const { complaintTypeId } = req.query;

  if (!complaintTypeId) {
    return res.status(400).json({ message: "complaintTypeId is required" });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT var_complsubtype_subtupe, num_complsubtype_id
      FROM aomcm_complaintsubtype_def
      WHERE num_complsubtype_compltypid = :complaintTypeId
    `;

    const result = await connection.execute(query, { complaintTypeId }, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error('Error fetching complaint subtypes:', err);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error('Error closing DB connection:', closeErr);
      }
    }
  }
}

module.exports = getComplaintSubTypes;
