const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getUserWardMapping(req, res) {
  const { userId } = req.query; // Correct way to extract userId from query params

  if (!userId) {
    return res.status(400).json({ message: 'User ID is missing in query parameters' });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT * 
      FROM crm.aomcm_crmuserward_det 
      WHERE var_crmuserward_userid = :userId
    `;

    const result = await connection.execute(
      query,
      { userId },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching user ward mapping:', err);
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

module.exports = getUserWardMapping;
