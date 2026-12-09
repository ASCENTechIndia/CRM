const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getDeptList(req, res) {
  const ulbid = req.query.ulbid;  // default to 890 if not provided

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT deptname, deptid
      FROM prop.vw_deptconfig
      WHERE ulbid = :ulbid
      ORDER BY deptname
    `;

    const result = await connection.execute(
      query,
      { ulbid },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching department list:', err);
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

module.exports = getDeptList;
