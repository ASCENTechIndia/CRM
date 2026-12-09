const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchMonthlyComplaintSummary(req, res) {
  const { ulbId, year, month, departmentIds } = req.query;

  let filters = [];
  let binds = {};

  // Apply only if ulbId is present
  if (ulbId && !isNaN(ulbId)) {
    filters.push("dt.num_monthly_ulbid = :ulbId");
    binds.ulbId = Number(ulbId);
  }

  if (year && !isNaN(year)) {
    filters.push("dt.NUM_MONTHLY_YEAR = :year");
    binds.year = Number(year);
  }

  if (month && !isNaN(month)) {
    filters.push("dt.NUM_MONTHLY_MONTH = :month");
    binds.month = Number(month);
  }

  let deptCondition = "";
  let deptBinds = {};

  if (departmentIds) {
    const departmentIdList = departmentIds
      .split(',')
      .map(id => Number(id.trim()))
      .filter(id => !isNaN(id));

    if (departmentIdList.length > 0) {
      deptCondition = `AND df.deptid IN (${departmentIdList
        .map((_, i) => `:dept${i}`)
        .join(', ')})`;
      deptBinds = departmentIdList.reduce((acc, id, i) => {
        acc[`dept${i}`] = id;
        return acc;
      }, {});
    }
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
          deptid, 
          deptName,
          subtypeid,
          COMPLSUBTYPE_SUBTUPE,
          CompMonth,
          CompYear,
          SUM(DAY1) DAY1, SUM(DAY2) DAY2, SUM(DAY3) DAY3, SUM(DAY4) DAY4, SUM(DAY5) DAY5,
          SUM(DAY6) DAY6, SUM(DAY7) DAY7, SUM(DAY8) DAY8, SUM(DAY9) DAY9, SUM(DAY10) DAY10,
          SUM(DAY11) DAY11, SUM(DAY12) DAY12, SUM(DAY13) DAY13, SUM(DAY14) DAY14, SUM(DAY15) DAY15,
          SUM(DAY16) DAY16, SUM(DAY17) DAY17, SUM(DAY18) DAY18, SUM(DAY19) DAY19, SUM(DAY20) DAY20,
          SUM(DAY21) DAY21, SUM(DAY22) DAY22, SUM(DAY23) DAY23, SUM(DAY24) DAY24, SUM(DAY25) DAY25,
          SUM(DAY26) DAY26, SUM(DAY27) DAY27, SUM(DAY28) DAY28, SUM(DAY29) DAY29, SUM(DAY30) DAY30,
          SUM(DAY31) DAY31
      FROM (
          SELECT 
              dt.num_monthly_deptid AS deptid,
              df.deptname AS deptName,
              dt.num_monthly_subtypeid AS subtypeid,
              s.VAR_COMPLSUBTYPE_SUBTUPE AS COMPLSUBTYPE_SUBTUPE,
              dt.NUM_MONTHLY_MONTH AS CompMonth,
              dt.NUM_MONTHLY_YEAR AS CompYear,
              CASE WHEN dt.num_monthly_day = 1 THEN dt.num_monthly_count ELSE 0 END AS DAY1,
              CASE WHEN dt.num_monthly_day = 2 THEN dt.num_monthly_count ELSE 0 END AS DAY2,
              CASE WHEN dt.num_monthly_day = 3 THEN dt.num_monthly_count ELSE 0 END AS DAY3,
              CASE WHEN dt.num_monthly_day = 4 THEN dt.num_monthly_count ELSE 0 END AS DAY4,
              CASE WHEN dt.num_monthly_day = 5 THEN dt.num_monthly_count ELSE 0 END AS DAY5,
              CASE WHEN dt.num_monthly_day = 6 THEN dt.num_monthly_count ELSE 0 END AS DAY6,
              CASE WHEN dt.num_monthly_day = 7 THEN dt.num_monthly_count ELSE 0 END AS DAY7,
              CASE WHEN dt.num_monthly_day = 8 THEN dt.num_monthly_count ELSE 0 END AS DAY8,
              CASE WHEN dt.num_monthly_day = 9 THEN dt.num_monthly_count ELSE 0 END AS DAY9,
              CASE WHEN dt.num_monthly_day = 10 THEN dt.num_monthly_count ELSE 0 END AS DAY10,
              CASE WHEN dt.num_monthly_day = 11 THEN dt.num_monthly_count ELSE 0 END AS DAY11,
              CASE WHEN dt.num_monthly_day = 12 THEN dt.num_monthly_count ELSE 0 END AS DAY12,
              CASE WHEN dt.num_monthly_day = 13 THEN dt.num_monthly_count ELSE 0 END AS DAY13,
              CASE WHEN dt.num_monthly_day = 14 THEN dt.num_monthly_count ELSE 0 END AS DAY14,
              CASE WHEN dt.num_monthly_day = 15 THEN dt.num_monthly_count ELSE 0 END AS DAY15,
              CASE WHEN dt.num_monthly_day = 16 THEN dt.num_monthly_count ELSE 0 END AS DAY16,
              CASE WHEN dt.num_monthly_day = 17 THEN dt.num_monthly_count ELSE 0 END AS DAY17,
              CASE WHEN dt.num_monthly_day = 18 THEN dt.num_monthly_count ELSE 0 END AS DAY18,
              CASE WHEN dt.num_monthly_day = 19 THEN dt.num_monthly_count ELSE 0 END AS DAY19,
              CASE WHEN dt.num_monthly_day = 20 THEN dt.num_monthly_count ELSE 0 END AS DAY20,
              CASE WHEN dt.num_monthly_day = 21 THEN dt.num_monthly_count ELSE 0 END AS DAY21,
              CASE WHEN dt.num_monthly_day = 22 THEN dt.num_monthly_count ELSE 0 END AS DAY22,
              CASE WHEN dt.num_monthly_day = 23 THEN dt.num_monthly_count ELSE 0 END AS DAY23,
              CASE WHEN dt.num_monthly_day = 24 THEN dt.num_monthly_count ELSE 0 END AS DAY24,
              CASE WHEN dt.num_monthly_day = 25 THEN dt.num_monthly_count ELSE 0 END AS DAY25,
              CASE WHEN dt.num_monthly_day = 26 THEN dt.num_monthly_count ELSE 0 END AS DAY26,
              CASE WHEN dt.num_monthly_day = 27 THEN dt.num_monthly_count ELSE 0 END AS DAY27,
              CASE WHEN dt.num_monthly_day = 28 THEN dt.num_monthly_count ELSE 0 END AS DAY28,
              CASE WHEN dt.num_monthly_day = 29 THEN dt.num_monthly_count ELSE 0 END AS DAY29,
              CASE WHEN dt.num_monthly_day = 30 THEN dt.num_monthly_count ELSE 0 END AS DAY30,
              CASE WHEN dt.num_monthly_day = 31 THEN dt.num_monthly_count ELSE 0 END AS DAY31
          FROM crm.aomcm_monthly_det dt
          INNER JOIN prop.vw_deptconfig df 
            ON dt.num_monthly_deptid = df.deptid AND df.ulbid = dt.num_monthly_ulbid
          INNER JOIN crm.aomcm_complaintsubtype_def s 
            ON dt.num_monthly_subtypeid = s.num_complsubtype_id AND s.num_complaintsubtype_ulbid = dt.num_monthly_ulbid
          WHERE dt.NUM_MONTHLY_DAY BETWEEN 1 AND 31
            ${filters.length > 0 ? `AND ${filters.join(' AND ')}` : ''}
      )
      GROUP BY deptid, deptName, subtypeid, COMPLSUBTYPE_SUBTUPE, CompMonth, CompYear
      ORDER BY deptid, subtypeid
    `;

    const result = await connection.execute(query, { ...binds, ...deptBinds }, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching monthly complaint summary:", err);
    res.status(500).json({ message: "Internal Server Error", error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Error closing DB connection:", err);
      }
    }
  }
}

module.exports = fetchMonthlyComplaintSummary;


// remove  ${deptCondition} this condition from live query