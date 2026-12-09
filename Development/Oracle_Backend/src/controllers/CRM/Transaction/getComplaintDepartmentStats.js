const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintDepartmentStats(req, res) {
    const {ulbId} = req.query;
  let connection;

  try {
    connection = await getConnection();

    const query = `
                SELECT *
  FROM (SELECT *
          FROM (SELECT NVL (SUM (pending), 0) AS assigned,
                       NVL (SUM (work_assign) , 0) AS wip,
                       NVL (SUM (close), 0) AS closed,
                       NVL (SUM (pending) + SUM (work_assign) + SUM (close), 0) AS total_cnt,
                       CASE WHEN (SUM (pending) + SUM (work_assign) + SUM (close)) > 0 THEN (ROUND ( (SUM (close) * 100) / (SUM (pending) + SUM (work_assign) + SUM (close)), 2)) ELSE 0 END AS numresperc,
                       CASE WHEN (SUM (pending) + SUM (work_assign) + SUM (close)) > 0 THEN TO_CHAR (ROUND ( (SUM (close) * 100) / (SUM (pending) + SUM (work_assign) + SUM (close)), 2)) || '%' ELSE '0%' END AS resolvedpercentage,
                       typename, typeid
                  FROM (SELECT pending AS pending, work_assign AS work_assign,
                               close, deptengname typename, deptid typeid
                          FROM crm.view_analysismmcdtls_web
                         WHERE     1 = 1
                               AND ulbid = :ulbId)
                GROUP BY typename, typeid
                ORDER BY 3 ASC))
    `;

    const result = await connection.execute(
      query,
      { ulbId: ulbId }, // Use dynamic value if needed
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.status(200).json(result.rows);

  } catch (err) {
    console.error('Error fetching department statistics:', err);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error('Error closing DB connection:', closeErr);
      }
    }
  }
}

module.exports = getComplaintDepartmentStats;
