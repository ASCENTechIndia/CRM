const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchComplaintTypes(req, res) {
  const { ulbId } = req.query;

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        a.var_complnttyp_type AS complnttyp_type,
        a.num_complnttyp_id AS complnttyp_id
      FROM crm.aomcm_complainttype_def a
      INNER JOIN crm.aomcm_complainttype_config b 
        ON b.var_complnttyp_typeid = a.num_complnttyp_id
      WHERE b.num_complainttype_ulbid = :ulbId
    `;

    const binds = {
      ulbId: Number(ulbId)
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching complaint types:", err);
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

module.exports = fetchComplaintTypes;
