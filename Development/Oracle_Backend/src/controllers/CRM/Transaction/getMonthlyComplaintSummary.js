const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

const getMonthlyComplaintSummary = async (req, res) => {
  let connection;

  const {
    year,
    ulbId,
    deptIds // optional
  } = req.query;

  // Parse bind variables
  const bindParams = {
    year: parseInt(year),
    ulbId: parseInt(ulbId),
  };

  let deptCondition = "";
  let deptBindParams = {};

  // Optional department IDs logic
  if (deptIds) {
    const deptIdArray = deptIds
      .split(',')
      .map(id => id.trim())
      .filter(id => id)
      .map((id) => parseInt(id));

    if (deptIdArray.length > 0) {
      const deptBinds = deptIdArray.map((_, i) => `:dept${i}`).join(', ');
      deptCondition = `AND df.deptid IN (${deptBinds})`;

      deptBindParams = deptIdArray.reduce((acc, id, i) => {
        acc[`dept${i}`] = id;
        return acc;
      }, {});
    }
  }

  try {
    connection = await getConnection();

       const query = `
      SELECT 
          deptid,
          deptName,
          subtypeid,
          COMPLSUBTYPE_SUBTUPE,
          CompYear,
          SUM(MONTH1) AS MONTH1,
          SUM(MONTH2) AS MONTH2,
          SUM(MONTH3) AS MONTH3,
          SUM(MONTH4) AS MONTH4,
          SUM(MONTH5) AS MONTH5,
          SUM(MONTH6) AS MONTH6,
          SUM(MONTH7) AS MONTH7,
          SUM(MONTH8) AS MONTH8,
          SUM(MONTH9) AS MONTH9,
          SUM(MONTH10) AS MONTH10,
          SUM(MONTH11) AS MONTH11,
          SUM(MONTH12) AS MONTH12
      FROM (
          SELECT
              dt.num_monthly_deptid AS deptid,
              df.deptname AS deptName,
              dt.num_monthly_subtypeid AS subtypeid,
              s.VAR_COMPLSUBTYPE_SUBTUPE AS COMPLSUBTYPE_SUBTUPE,
              dt.NUM_MONTHLY_MONTH AS CompMonth,
              dt.NUM_MONTHLY_YEAR AS CompYear,
              CASE WHEN dt.num_monthly_month = 1 THEN dt.num_monthly_count ELSE NULL END AS MONTH1,
              CASE WHEN dt.num_monthly_month = 2 THEN dt.num_monthly_count ELSE NULL END AS MONTH2,
              CASE WHEN dt.num_monthly_month = 3 THEN dt.num_monthly_count ELSE NULL END AS MONTH3,
              CASE WHEN dt.num_monthly_month = 4 THEN dt.num_monthly_count ELSE NULL END AS MONTH4,
              CASE WHEN dt.num_monthly_month = 5 THEN dt.num_monthly_count ELSE NULL END AS MONTH5,
              CASE WHEN dt.num_monthly_month = 6 THEN dt.num_monthly_count ELSE NULL END AS MONTH6,
              CASE WHEN dt.num_monthly_month = 7 THEN dt.num_monthly_count ELSE NULL END AS MONTH7,
              CASE WHEN dt.num_monthly_month = 8 THEN dt.num_monthly_count ELSE NULL END AS MONTH8,
              CASE WHEN dt.num_monthly_month = 9 THEN dt.num_monthly_count ELSE NULL END AS MONTH9,
              CASE WHEN dt.num_monthly_month = 10 THEN dt.num_monthly_count ELSE NULL END AS MONTH10,
              CASE WHEN dt.num_monthly_month = 11 THEN dt.num_monthly_count ELSE NULL END AS MONTH11,
              CASE WHEN dt.num_monthly_month = 12 THEN dt.num_monthly_count ELSE NULL END AS MONTH12
          FROM crm.aomcm_monthly_det dt
          INNER JOIN prop.vw_deptconfig df 
              ON dt.num_monthly_deptid = df.deptid 
              AND df.ulbid = dt.num_monthly_ulbid
          INNER JOIN crm.aomcm_complaintsubtype_def s 
              ON dt.num_monthly_subtypeid = s.num_complsubtype_id 
              AND s.num_complaintsubtype_ulbid = dt.num_monthly_ulbid
          WHERE dt.NUM_MONTHLY_YEAR = :year
            AND dt.num_monthly_ulbid = :ulbId
      )
      GROUP BY 
          deptid, deptName, subtypeid, COMPLSUBTYPE_SUBTUPE, CompYear
      ORDER BY deptName ASC, subtypeid ASC
    `;

    const result = await connection.execute(query, { ...bindParams, ...deptBindParams }, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json({
      success: true,
      data: result.rows
    });

  } catch (err) {
    console.error('Error fetching monthly complaint summary:', err);
    res.status(500).json({
      success: false,
      message: 'Internal Server Error',
      error: err.message
    });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error('Error closing connection:', closeErr);
      }
    }
  }
};

module.exports = getMonthlyComplaintSummary;


// remove ${deptCondition} this condition from live query