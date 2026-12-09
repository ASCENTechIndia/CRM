const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintDocuments(req, res) {
  const { cmplID, cmplno } = req.query;

  if (!cmplID || !cmplno) {
    return res.status(400).json({ message: "Missing 'cmplID' or 'cmplno' in query." });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        num_doc_id AS id,
        num_doc_complntid AS complntid,
        var_doc_cmplno AS cmplno,
        var_doc_name AS DocumentName,
        blob_doc_image AS doc_image
      FROM crm.aomcm_complaintdoc_def
      WHERE num_doc_complntid = :cmplID 
        AND var_doc_cmplno = :cmplno
    `;

    const binds = { cmplID, cmplno };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      fetchInfo: {
        "DOC_IMAGE": { type: oracledb.BUFFER } // For BLOB handling
      }
    });

    const documents = result.rows.map(row => ({
      id: row.ID,
      complntid: row.COMPLNTID,
      cmplno: row.CMPLNO,
      DocumentName: row.DOCUMENTNAME,
      doc_image: row.DOC_IMAGE ? row.DOC_IMAGE.toString('base64') : null // Base64 encode
    }));

    res.status(200).json({ documents });

  } catch (err) {
    console.error("Error fetching complaint documents:", err);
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

module.exports = getComplaintDocuments;
