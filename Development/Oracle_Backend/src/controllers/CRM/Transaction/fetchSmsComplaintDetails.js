const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchSmsComplaintDetails(req, res) {
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        num_smscmpl_id,
        var_smscmpl_cmplcode,
        var_smscmplcmplsubcode,
        num_smscmpl_phoneno,
        var_smscmpl_smstext,
        dat_smscmpl_smsrecvddate,
        num_smscmpl_cmptype_id,
        var_smscmpl_img_relative,
        var_smscmpl_cmpsource,
        var_smscmpl_location,
        var_smscmpl_custname,
        num_smscmpl_cmpsubtype_id
      FROM 
        crm.MVIEW_FRM_CMP_REQ_LIST
      WHERE 
        var_smscmpl_status IS NULL
    `;

    const result = await connection.execute(query, [], {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching SMS complaint details:", err);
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

module.exports = fetchSmsComplaintDetails;
