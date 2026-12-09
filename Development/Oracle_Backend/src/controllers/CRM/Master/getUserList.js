const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getUserList(req, res) {
  let connection;
  
  const ulbId = req.query.ulbId; 
  try {
    connection = await getConnection();

    const query = `
      SELECT num_user_userid AS user_username, num_user_userid AS userid
      FROM admins.aoma_user_def
      WHERE num_user_ulbid = :ulbId
    `;

    const result = await connection.execute(
      query,
      { ulbId }, // Dynamic ulbId from the request query
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching user list:', err);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error('Error closing DB connection:', err);
      }
    }
  }
}

module.exports = getUserList;
