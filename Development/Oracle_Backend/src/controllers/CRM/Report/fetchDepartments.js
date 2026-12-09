const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchDepartments(req, res) {
  const {ulbid} = req.query;
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT deptname, deptid
      FROM prop.vw_deptconfig
      WHERE ulbid = :ulbid and deptid in (7,24,27,404) 
        order by deptname 
    `;

    const binds = {
      ulbid  // You can make this dynamic using req.query.ulbid or req.params.ulbid
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching department config:', err);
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

module.exports = fetchDepartments;
