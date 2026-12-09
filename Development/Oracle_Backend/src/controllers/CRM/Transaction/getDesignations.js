const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getDesignations(req, res) {
  const ulbId = req.query.ulbId;  // fallback value if not passed
  const deptId = req.query.deptId;

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT desigantion_name, desigantion_id 
      FROM prop.vw_desigantionconfig 
      WHERE desig_ulbid = :ulbId AND dept_id = :deptId 
      ORDER BY desigantion_name
    `;

    const result = await connection.execute(
      query,
      { ulbId, deptId },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching designations:', err);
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

module.exports = getDesignations;
