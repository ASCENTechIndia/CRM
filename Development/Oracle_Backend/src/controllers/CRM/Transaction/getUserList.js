const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getUserList(req, res) {
  let connection;
  const { orgId } = req.query;

  console.log('🔍 Incoming request for getUserList');
  console.log('📥 Received orgId:', orgId);

  if (!orgId) {
    console.warn('⚠️ orgId is missing in query parameters');
    return res.status(400).json({ message: 'orgId is required' });
  }

  try {
    connection = await getConnection();
    console.log('✅ Oracle DB connection established');

    const query = `
      SELECT 
        var_user_username AS username, 
        num_user_userid AS userId 
      FROM 
        admins.aoma_user_def
      WHERE 
        num_user_ulbid = :orgId
    `;

    console.log('📤 Executing query with bind:', { orgId: Number(orgId) });

    const result = await connection.execute(
      query,
      { orgId: Number(orgId) }, // ensure it's a number
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    console.log('✅ Query executed successfully');
    console.log('📦 Result metadata:', result.metaData);
    console.log('📊 Rows fetched:', result.rows.length);
    console.log('🧾 Data:', result.rows);

    if (result.rows.length === 0) {
      console.warn('⚠️ No users found for orgId:', orgId);
    }

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('❌ Error fetching user list:', err);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
        console.log('🔒 DB connection closed');
      } catch (closeErr) {
        console.error('❌ Error closing DB connection:', closeErr);
      }
    }
  }
}

module.exports = getUserList;
