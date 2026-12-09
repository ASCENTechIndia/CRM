const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchComplaintSubtypes(req, res) {
  const { ulbid, complaintType } = req.query;

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT  
        num_complsubtype_id AS Comsubtypeid,
        var_complsubtype_subtupe AS CompSubtypeName,
        'N' AS previousStatus,
        'N' AS currentStatus
      FROM crm.aomcm_complaintsubtype_def
      WHERE num_complaintsubtype_ulbid = :ulbid
        AND num_complsubtype_compltypid = :complaintType
      ORDER BY Comsubtypeid
    `;

    const binds = {
      ulbid: Number(ulbid),
      complaintType: Number(complaintType)
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching complaint subtypes:", err);
    res.status(500).json({ message: "Internal Server Error", error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing DB connection:", closeErr);
      }
    }
  }
}

module.exports = fetchComplaintSubtypes;
