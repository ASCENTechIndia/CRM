// const oracledb = require('oracledb');
// const { getConnection } = require('../../../config/database');

// async function updateComplaintImage(req, res) {
//   let { compId, imageBuffer } = req.body;

//   let connection;

//   try {
//     connection = await getConnection();

//     const query = `
//       UPDATE crm.aomcm_complaintmast_def 
//       SET img_complnt_picture = :BLOBLogo 
//       WHERE num_complnt_id = :compId
//     `;

//     const bindParams = {
//       BLOBLogo: Buffer.from(imageBuffer, 'base64'),
//       compId: compId // keep it as a string
//     };

//     console.log('Executing update with parameters:', { compId });

//     const result = await connection.execute(query, bindParams, { autoCommit: true });

//     if (result.rowsAffected === 0) {
//       return res.status(404).json({ message: 'No complaint found with the given ID.' });
//     }

//     return res.status(200).json({ message: 'Image updated successfully.' });
//   } catch (err) {
//     console.error('Error updating complaint image:', err);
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

// module.exports = updateComplaintImage;

const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function updateComplaintImage(req, res) {
  const compId = req.body.compId;
  const file = req.file;

  if (!file || !compId) {
    return res.status(400).json({ message: "Missing compId or image file." });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      UPDATE crm.aomcm_complaintmast_def 
      SET img_complnt_picture = :BLOBLogo 
      WHERE num_complnt_id = :compId
    `;

    const bindParams = {
      BLOBLogo: file.buffer, // use buffer from multer
      compId,
    };

    const result = await connection.execute(query, bindParams, { autoCommit: true });

    if (result.rowsAffected === 0) {
      return res.status(404).json({ message: "No complaint found with the given ID." });
    }

    return res.status(200).json({ message: "Image updated successfully." });
  } catch (err) {
    console.error("Error updating complaint image:", err);
    return res.status(500).json({ message: "Internal Server Error", error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing connection:", closeErr);
      }
    }
  }
}
module.exports = updateComplaintImage;