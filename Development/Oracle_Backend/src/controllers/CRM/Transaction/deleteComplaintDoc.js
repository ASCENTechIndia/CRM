const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function deleteComplaintDoc(req, res) {
  const { CompID, CompNo } = req.body; // Or req.query depending on your method

  let connection;

  try {
    connection = await getConnection();

    const result = await connection.execute(
      `DELETE FROM aomcm_complaintdoc_def 
       WHERE num_doc_complntid = :compId 
         AND var_doc_cmplno = :compNo`,
      {
        compId: CompID,
        compNo: CompNo
      },
      { autoCommit: true }
    );

    res.json({
      success: true,
      rowsDeleted: result.rowsAffected
    });

  } catch (err) {
    console.error('❌ Error deleting complaint document:', err);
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

module.exports = deleteComplaintDoc;
