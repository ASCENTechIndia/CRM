// const oracledb = require('oracledb');
// const { getConnection } = require('../../../config/database');

// async function updateComplaintImage(req, res) {
//   const { compId, base64Image } = req.body;
 
// //   if (!compId || !base64Image) {
// //     return res.status(400).json({ message: 'compId and base64Image are required.' });
// //   }

//   // Convert base64 to Buffer
//   const imageBuffer = Buffer.from(base64Image, 'base64');

//   let connection;

//   try {
//     connection = await getConnection();

//     const result = await connection.execute(
//       `
//       UPDATE crm.aomcm_complaintmast_def 
//       SET img_complnt_picture = :BLOBLogo 
//       WHERE VAR_COMPLNT_MAINCMPLNO = :compId
//       `,
//       {
//         BLOBLogo: imageBuffer,
//         compId: { val: compId, dir: oracledb.BIND_IN }
//       },
//       { autoCommit: true }
//     );

//     if (result.rowsAffected === 0) {
//       return res.status(404).json({ message: 'No complaint found with the given ID.' });
//     }

//     res.status(200).json({ message: 'Image updated successfully.' });
//   } catch (err) {
//     console.error('Error updating complaint image:', err);
//     res.status(500).json({ message: 'Internal Server Error', error: err.message });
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

// module.exports = updateComplaintImage;


const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

// Multer is only used in the route, not here
async function updateComplaintImage(req, res) {
  const compId = req.body.compId;
  const file = req.file; // multer puts the uploaded file here

  if (!compId || !file) {
    return res.status(400).json({ message: 'Missing compId or image file.' });
  }

  let connection;

  try {
    connection = await getConnection();

    const result = await connection.execute(
      `
      UPDATE crm.aomcm_complaintmast_def
      SET img_complnt_picture = :BLOBLogo
      WHERE VAR_COMPLNT_MAINCMPLNO = :compId
      `,
      {
        BLOBLogo: file.buffer, // file buffer from multer
        compId,
      },
      { autoCommit: true }
    );

    if (result.rowsAffected === 0) {
      return res.status(404).json({ message: 'No complaint found with the given ID.' });
    }

    res.status(200).json({ message: 'Image updated successfully.' });
  } catch (err) {
    console.error('Error updating complaint image:', err);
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

module.exports =  updateComplaintImage ;
