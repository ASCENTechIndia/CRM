const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchComplaintDocuments(req, res) {
  const { complntid, cmplno } = req.query;

  if (!complntid || isNaN(complntid) || !cmplno) {
    return res.status(400).json({
      message: "Missing or invalid parameters. 'complntid' must be a number and 'cmplno' is required."
    });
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
      WHERE num_doc_complntid = :complntid
        AND var_doc_cmplno = :cmplno
    `;

    const binds = {
      complntid: Number(complntid),
      cmplno: cmplno
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      fetchInfo: {
        DOC_IMAGE: { type: oracledb.BUFFER } // force blob -> buffer
      }
    });

    const documents = result.rows.map(row => {
      let base64Image = null;

      if (row.DOC_IMAGE && Buffer.isBuffer(row.DOC_IMAGE)) {
        base64Image = row.DOC_IMAGE.toString('base64');
      }

      return {
        id: row.ID,
        complntid: row.COMPLNTID,
        cmplno: row.CMPLNO,
        DocumentName: row.DOCUMENTNAME,
        doc_image: base64Image // plain base64 string (no Buffer object)
      };
    });

    res.status(200).json(documents);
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

module.exports = fetchComplaintDocuments;
