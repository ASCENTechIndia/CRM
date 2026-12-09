const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchComplaintSubtypeConfig(req, res) {
  const ulbId = Number(req.query.ulbId || 0);
  const complaintSubTypeId = Number(req.query.ComplaintSubTypeid || 0);

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        b.num_complsubtype_id,
        b.num_complsubtype_complsubtypid AS complsubtypid,
        b.num_complaintsubtype_ulbid
      FROM crm.aomcm_complaintsubtype_config b
      INNER JOIN crm.aomcm_complaintsubtype_def c 
        ON c.num_complsubtype_id = b.num_complsubtype_complsubtypid
      WHERE 1 = 1
        AND (:ulbId = 0 OR b.num_complaintsubtype_ulbid = :ulbId)
        AND (:complSubTypeId = 0 OR c.num_complsubtype_compltypid = :complSubTypeId)
    `;

    const binds = {
      ulbId,
      complSubTypeId: complaintSubTypeId
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching complaint subtype config:", err);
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

module.exports = fetchComplaintSubtypeConfig;
