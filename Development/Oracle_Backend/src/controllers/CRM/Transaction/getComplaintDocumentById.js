const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintDocumentById(req, res) {
  const { fileId } = req.query;

  if (!fileId) {
    return res.status(400).json({ message: "Missing 'fileId' in query." });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        num_doc_id AS id,
        var_doc_name AS DocumentName,
        blob_doc_image AS doc_image
      FROM crm.aomcm_complaintdoc_def
      WHERE num_doc_id = :fileId
    `;

    const binds = { fileId };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      fetchInfo: {
        "DOC_IMAGE": { type: oracledb.BUFFER } // For BLOB handling
      }
    });

    const doc = result.rows?.[0];

    if (!doc) {
      return res.status(404).json({ message: "Document not found." });
    }

    res.status(200).json({
      id: doc.ID,
      DocumentName: doc.DOCUMENTNAME,
      doc_image: doc.DOC_IMAGE ? doc.DOC_IMAGE.toString('base64') : null
    });

  } catch (err) {
    console.error("Error fetching document by ID:", err);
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

module.exports = getComplaintDocumentById;
