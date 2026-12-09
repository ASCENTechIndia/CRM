const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintSubTypes(req, res) {
  const OrgId = req.query.OrgId; // or use req.session.OrgId
  const ComplaintTypeId = req.query.ComplaintTypeId; // or req.body.ComplaintTypeId

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT
        cd.var_complsubtype_subtupe,
        cd.num_complsubtype_id
      FROM crm.aomcm_complaintsubtype_def cd
      INNER JOIN crm.aomcm_complaintsubtype_config cf
        ON cd.num_complsubtype_id = cf.num_complsubtype_complsubtypid
      WHERE cf.num_complaintsubtype_ulbid = :OrgId
        AND num_complsubtype_compltypid = :ComplaintTypeId
    `;

    const binds = {
      OrgId,
      ComplaintTypeId
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error('Error fetching complaint subtypes:', err);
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

module.exports = getComplaintSubTypes;
