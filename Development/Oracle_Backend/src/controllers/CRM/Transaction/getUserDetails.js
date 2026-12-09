const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getUserDetails(req, res) {
  const userId = req.query.userId; // Extract the actual query parameter

  if (!userId) {
    return res.status(400).json({ message: 'User ID is missing in query parameters' });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        num_user_userid AS userid,
        var_user_username AS username,
        var_user_mobno AS mobno,
        dat_user_validfrom AS validfrom,
        dat_user_validupto AS validupto,
        num_user_deptid AS deptid,
        num_user_desgid AS desgid
      FROM 
        admins.aoma_user_def
      WHERE 
        num_user_userid = :userId
    `;

    const result = await connection.execute(
      query,
      { userId: userId}, // Make sure it's a number
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.status(200).json(result.rows[0] || {}); // Return single user or empty object
  } catch (err) {
    console.error('Error fetching user details:', err);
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

module.exports = getUserDetails;
