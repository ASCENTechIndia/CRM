const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getPrabhagList(req, res) {
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        var_prabhag_name AS PrabhagName, 
        num_prabhag_id AS PrabhagId 
      FROM 
        crm.aomcm_prabhag_mas
    `;

    const result = await connection.execute(query, [], {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching prabhag list:', err);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error('Error closing connection:', closeErr);
      }
    }
  }
}

module.exports = getPrabhagList;
