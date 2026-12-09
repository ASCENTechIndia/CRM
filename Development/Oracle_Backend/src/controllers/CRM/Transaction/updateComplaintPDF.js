const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function updateComplaintPDF(req, res) {
  const { compId, base64PDF } = req.body;

//   if (!compId || !base64PDF) {
//     return res.status(400).json({ message: 'compId and base64PDF are required.' });
//   }

  // Convert base64 string to buffer (binary)
  const pdfBuffer = Buffer.from(base64PDF, 'base64');

  let connection;

  try {
    connection = await getConnection();

    const result = await connection.execute(
      `
      UPDATE crm.aomcm_complaintmast_def 
      SET BLOB_COMPLNT_PDF = :BLOBLogo 
      WHERE VAR_COMPLNT_MAINCMPLNO = :compId
      `,
      {
        BLOBLogo: pdfBuffer,
        compId: { val: compId, dir: oracledb.BIND_IN }
      },
      { autoCommit: true }
    );

    if (result.rowsAffected === 0) {
      return res.status(404).json({ message: 'No complaint found with the given ID.' });
    }

    res.status(200).json({ message: 'PDF updated successfully.' });
  } catch (err) {
    console.error('Error updating complaint PDF:', err);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error('Error closing connection:', closeErr);
      }
    }
  }
}

module.exports = updateComplaintPDF;
