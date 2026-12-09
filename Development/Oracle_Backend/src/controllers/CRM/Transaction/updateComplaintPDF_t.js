// const oracledb = require('oracledb');
// const { getConnection } = require('../../../config/database');

// async function updateComplaintPDF(req, res) {
//   let { compId, pdfBuffer } = req.body; // pdfBuffer should be a base64 string

//   let connection;

//   try {
//     connection = await getConnection();

//     // const query = `
//     //   UPDATE crm.aomcm_complaintmast_def 
//     //   SET BLOB_COMPLNT_PDF = :BLOBLogo 
//     //   WHERE VAR_COMPLNT_MAINCMPLNO = :compId
//     // `;

//     const query = `
//       UPDATE crm.aomcm_complaintmast_def 
//       SET BLOB_COMPLNT_PDF = :BLOBLogo 
//       WHERE var_complnt_cmplno = :compId
//     `;
//     const bindParams = {
//       BLOBLogo: Buffer.from(pdfBuffer, 'base64'),
//       compId: compId // treat as string
//     };

//     console.log('Executing update with parameters:', bindParams);

//     const result = await connection.execute(query, bindParams, { autoCommit: true });

//     if (result.rowsAffected === 0) {
//       return res.status(404).json({ message: 'No complaint found with the given main complaint number.' });
//     }

//     return res.status(200).json({ message: 'PDF updated successfully.' });
//   } catch (err) {
//     console.error('Error updating complaint PDF:', err);
//     return res.status(500).json({ message: 'Internal Server Error', error: err.message });
//   } finally {
//     if (connection) {
//       try {
//         await connection.close();
//       } catch (closeErr) {
//         console.error('Error closing connection:', closeErr);
//       }
//     }
//   }
// }

// module.exports = updateComplaintPDF;


const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

// Controller to handle PDF upload
async function updateComplaintPDF(req, res) {
  try {
    const compId = req.body.compId;
    const file = req.file;

    if (!file || !compId) {
      return res.status(400).json({ message: 'Missing compId or PDF file.' });
    }

    const connection = await getConnection();

    const query = `
      UPDATE crm.aomcm_complaintmast_def
      SET BLOB_COMPLNT_PDF = :pdfBlob
      WHERE var_complnt_cmplno = :compId
    `;

    const bindParams = {
      pdfBlob: file.buffer,
      compId
    };

    const result = await connection.execute(query, bindParams, { autoCommit: true });

    await connection.close();

    if (result.rowsAffected === 0) {
      return res.status(404).json({ message: 'No complaint found with the given complaint number.' });
    }

    return res.status(200).json({ message: 'PDF updated successfully.' });
  } catch (err) {
    console.error('Error updating complaint PDF:', err);
    return res.status(500).json({ message: 'Internal Server Error', error: err.message });
  }
}

module.exports =  updateComplaintPDF ;

