const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchWebServiceLogs(req, res) {
  const { fromDate, toDate, userId, methodName } = req.query;

  if (!fromDate || !toDate) {
    return res.status(400).json({ message: "Missing 'fromDate' or 'toDate'. Both are required." });
  }

  let connection;

  try {
    connection = await getConnection();

    // Build the query with dynamic conditions
    let query = `
      SELECT 
        var_webservice_userid AS userid,
        var_webservice_methodname AS methodname,
        var_webservice_reqstr AS reqstr,
        dat_webservice_date AS xdate
      FROM 
        crm.aomcm_webservice_log
      WHERE 
        TRUNC(dat_webservice_date) BETWEEN TO_DATE(:fromDate, 'dd-MM-yyyy') AND TO_DATE(:toDate, 'dd-MM-yyyy')
    `;

    // Create binds object for query parameters
    const binds = {
      fromDate: fromDate,
      toDate: toDate
    };

    // Optional filters based on query parameters
    if (userId) {
      query += ` AND var_webservice_userid = :userId`;
      binds.userId = userId;
    }

    if (methodName) {
      query += ` AND var_webservice_methodname = :methodName`;
      binds.methodName = methodName;
    }

    query += ` ORDER BY dat_webservice_date DESC`;

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching web service logs:", err);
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

module.exports = fetchWebServiceLogs;
