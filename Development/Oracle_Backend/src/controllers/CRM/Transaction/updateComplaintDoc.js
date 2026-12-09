// const oracledb = require('oracledb');
// const { getConnection } = require('../../../config/database');

// async function updateComplaintDoc(req, res) {
//   let connection;

//   try {
//     const { compId, doctype, docextension } = req.body;
//     const blobBuffer = req.file?.buffer; // Assuming you're using multer for file upload

//     // if (!compId || !doctype || !docextension || !blobBuffer) {
//     //   return res.status(400).json({ message: 'Missing required data' });
//     // }

//     connection = await getConnection();

//     const query = `
//       UPDATE crm.aomcm_complaintdetn_def
//       SET img_doc_data = :BLOBLogo,
//           var_doc_type = :doctype,
//           var_doc_dataext = :docextension
//       WHERE var_cmltdet_cmplno = :compId
//     `;

//     const binds = {
//       BLOBLogo: blobBuffer,
//       doctype,
//       docextension,
//       compId
//     };

//     await connection.execute(query, binds, { autoCommit: true });

//     res.status(200).json({ message: 'Document updated successfully' });

//   } catch (err) {
//     console.error('Error updating complaint document:', err);
//     res.status(500).json({ message: 'Internal Server Error', error: err.message });
//   } finally {
//     if (connection) {
//       try {
//         await connection.close();
//       } catch (closeErr) {
//         console.error('Error closing DB connection:', closeErr);
//       }
//     }
//   }
// }

// module.exports = updateComplaintDoc;

// const oracledb = require('oracledb');
// const { getConnection } = require('../../../config/database');

// async function updateComplaintDoc(req, res) {
//   let connection;

//   try {
//     const { compId, doctype, docextension, base64Data } = req.body;

//     if (!compId || !doctype || !docextension || !base64Data) {
//       return res.status(400).json({ message: 'Missing required data' });
//     }

//     // Decode base64 string (remove data URL prefix if exists)
//     const matches = base64Data.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
//     const buffer = matches ? Buffer.from(matches[2], 'base64') : Buffer.from(base64Data, 'base64');

//     connection = await getConnection();

//     const query = `
//       UPDATE crm.aomcm_complaintdetn_def
//       SET img_doc_data = :BLOBLogo,
//           var_doc_type = :doctype,
//           var_doc_dataext = :docextension
//       WHERE var_cmltdet_cmplno = :compId
//     `;

//     const binds = {
//       BLOBLogo: buffer,
//       doctype,
//       docextension,
//       compId
//     };

//     await connection.execute(query, binds, { autoCommit: true });

//     res.status(200).json({ message: 'Document updated successfully' });

//   } catch (err) {
//     console.error('Error updating complaint document:', err);
//     res.status(500).json({ message: 'Internal Server Error', error: err.message });
//   } finally {
//     if (connection) {
//       try {
//         await connection.close();
//       } catch (closeErr) {
//         console.error('Error closing DB connection:', closeErr);
//       }
//     }
//   }
// }

// module.exports = updateComplaintDoc;


const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function updateComplaintDoc(req, res) {
  const { compId, doctype, docextension } = req.body;
  const file = req.file; // Multer adds this

  if (!file || !compId || !doctype || !docextension) {
    return res.status(400).json({ message: 'Missing required fields or file.' });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      UPDATE crm.aomcm_complaintdetn_def
      SET img_doc_data = :BLOBLogo,
          var_doc_type = :doctype,
          var_doc_dataext = :docextension
      WHERE var_cmltdet_cmplno = :compId
    `;

    const binds = {
      BLOBLogo: file.buffer, // Multer buffer
      doctype,
      docextension,
      compId
    };

    const result = await connection.execute(query, binds, { autoCommit: true });

    if (result.rowsAffected === 0) {
      return res.status(404).json({ message: 'No complaint found with the given ID.' });
    }

    res.status(200).json({ message: 'Document updated successfully.' });
  } catch (err) {
    console.error('Error updating complaint document:', err);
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

module.exports = updateComplaintDoc;
