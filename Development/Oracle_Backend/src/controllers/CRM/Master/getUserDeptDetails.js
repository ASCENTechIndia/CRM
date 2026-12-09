const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getUserDeptDetails(req, res) {
  let connection;
  
  
  const userId = req.query.userId;  

  try {
    connection = await getConnection();

    const query = `
      SELECT * 
      FROM crm.aomcm_crmuserdept_det 
      WHERE var_crmuserdept_userid = :userId
    `;

    const result = await connection.execute(
      query,
      { userId }, // Dynamic userId from the request query
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching user department details:', err);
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

module.exports = getUserDeptDetails;
