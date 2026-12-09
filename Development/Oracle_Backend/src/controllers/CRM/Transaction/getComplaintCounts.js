const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintCounts(req, res) {
  let connection;
 

  try {
     const { ulbId } = req.body;
     if (!ulbId) {
       return res.status(400).json({ message: 'Invalid or missing ulbId' });
     }
    connection = await getConnection();

    const query = `
      SELECT
        SUM(CASE WHEN currentstatus = 'CL' THEN 1 ELSE 0 END) AS "Close",
        SUM(CASE WHEN currentstatus = 'UP' THEN 1 ELSE 0 END) AS "Pending For Assign",
        SUM(CASE WHEN currentstatus = 'WA' THEN 1 ELSE 0 END) AS "Work_Assigned",
        COUNT(currentstatus) AS TOTAL
      FROM crm.view_complaint where ulbid=:ulbId
    `;

    const result = await connection.execute(query, { ulbId }, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching complaint counts:', err);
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

module.exports = getComplaintCounts;
