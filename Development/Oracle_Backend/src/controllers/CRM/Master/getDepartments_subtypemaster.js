const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getDepartments(req, res) {
  const ulbId = req.query.ulbId;  // ✅ Extract actual value

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT deptname, deptid
      FROM prop.vw_deptconfig
      WHERE ulbid = :ulbId
      ORDER BY deptname
    `;

    const result = await connection.execute(
      query,
      { ulbId: { val: ulbId } },  // ✅ Correct bind format
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching departments:", err);
    res.status(500).json({ message: "Internal Server Error", error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Error closing connection:", err);
      }
    }
  }
}

module.exports = getDepartments;
