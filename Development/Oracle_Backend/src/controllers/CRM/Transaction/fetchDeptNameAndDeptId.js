const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchDeptNameAndDeptId(req, res) {
  let connection;

  try {
    connection = await getConnection();

    const ulbid = req.params.orgId;
    const deptIdsParam = req.params.deptIdList;

    let sql = `
      SELECT
        deptname,
        deptid
      FROM
        prop.vw_deptconfig
      WHERE
        ulbid = :ulbid
    `;
    const binds = {
      ulbid: ulbid,
    };
    const options = {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    };

    if (deptIdsParam) {
      const deptIdArray = deptIdsParam.split(',').map(id => id.trim());
      if (deptIdArray.length === 1) {
        sql += ` AND deptid = :deptid0`;
        binds.deptid0 = deptIdArray[0];
      } else if (deptIdArray.length > 1) {
        const inClause = deptIdArray.map((_, index) => `:deptid${index}`).join(', ');
        sql += ` AND deptid IN (${inClause})`;
        deptIdArray.forEach((id, index) => {
          binds[`deptid${index}`] = id;
        });
      }
    }

    sql += ` ORDER BY deptname`;

    console.log("Executing SQL:", sql); // Add this for debugging
    console.log("Binds:", binds); // Add this for debugging

    const result = await connection.execute(sql, binds, options);
    res.json(result.rows);

  } catch (err) {
    console.error(err);
    res.status(500).send('Error fetching departments');
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error('Error closing connection', err);
      }
    }
  }
}
module.exports = fetchDeptNameAndDeptId