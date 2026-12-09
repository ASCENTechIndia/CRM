const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function insertComplaintDocument(req, res) {
  const { CompID, CompNo, DocumentName, base64Image, userID, ULBID } = req.body;

  let connection;

  try {
    // Convert Base64 to Buffer
    const imageBuffer = Buffer.from(base64Image, 'base64');

    connection = await getConnection();

    const result = await connection.execute(
      `INSERT INTO crm.aomcm_complaintdoc_def (
         num_doc_id,
         num_doc_complntid,
         var_doc_cmplno,
         var_doc_name,
         blob_doc_image,
         var_doc_insby,
         dat_doc_insdate,
         num_doc_ulbid
       ) VALUES (
         sq_complaintdoc.Nextval,
         :compId,
         :compNo,
         :docName,
         :docImage,
         :insertedBy,
         SYSDATE,
         :ulbId
       )`,
      {
        compId: CompID,
        compNo: CompNo,
        docName: DocumentName,
        docImage: imageBuffer,
        insertedBy: userID,
        ulbId: ULBID
      },
      { autoCommit: true }
    );

    res.json({
      success: true,
      rowsInserted: result.rowsAffected
    });

  } catch (err) {
    console.error('❌ Error inserting complaint document:', err);
    res.status(500).json({ success: false, error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error('❌ Error closing DB connection:', err);
      }
    }
  }
}

module.exports = insertComplaintDocument;
