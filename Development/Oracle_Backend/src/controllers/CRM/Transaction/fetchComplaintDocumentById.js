const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database'); // Adjust the path as necessary

async function fetchComplaintDocumentById(req, res) {
  const { docId } = req.query;

  // Validate input
  if (!docId || isNaN(docId)) {
    return res.status(400).json({
      message: "Invalid or missing 'docId'. It must be a number."
    });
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
      WHERE num_doc_id = :docId
    `;

    const binds = {
      docId: Number(docId)
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      fetchInfo: {
        DOC_IMAGE: { type: oracledb.BUFFER } // Optional: ensures BLOB is returned as Buffer
      }
    });

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Document not found." });
    }

    res.status(200).json(result.rows[0]);

  } catch (err) {
    console.error("Error fetching document:", err);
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

module.exports = fetchComplaintDocumentById;
