// const oracledb = require('oracledb');
// const { getConnection } = require('../../../config/database'); // Update the path accordingly

// async function updateComplaintDoc(req, res) {
//   let connection;

//   try {
//     const { compNo, userid, base64Image } = req.body;

//     if (!compNo || !userid || !base64Image) {
//       return res.status(400).json({ message: 'Missing required data' });
//     }

//     // Convert Base64 to Buffer
//     const blobBuffer = Buffer.from(base64Image, 'base64');

//     connection = await getConnection();

//     // Step 1: Get latest complaint status date
//     const maxDateResult = await connection.execute(
//       `
//       SELECT TO_CHAR(MAX(dat_complaintstat_date), 'DD-MON-YYYY HH24:MI:SS') AS maxDate
//       FROM crm.aomcm_complaintstat_log
//       WHERE num_complaintstat_complno = :compNo
//         AND var_complaintstat_insby = :userid
//       `,
//       { compNo, userid },
//       { outFormat: oracledb.OUT_FORMAT_OBJECT }
//     );

//     const maxDate = maxDateResult.rows?.[0]?.MAXDATE;

//     if (!maxDate) {
//       return res.status(404).json({ message: 'No matching complaint log found' });
//     }

//     // Step 2: Update the BLOB for the latest date
//     const updateResult = await connection.execute(
//       `
//       UPDATE aomcm_complaintstat_log
//       SET blob_complaintstat_image = :blob
//       WHERE num_complaintstat_complno = :compNo
//         AND var_complaintstat_insby = :userid
//         AND dat_complaintstat_date = TO_DATE(:maxDate, 'DD-MON-YYYY HH24:MI:SS')
//       `,
//       {
//         blob: blobBuffer,
//         compNo,
//         userid,
//         maxDate
//       },
//       { autoCommit: true }
//     );

//     res.status(200).json({ message: 'Complaint image updated successfully' });

//   } catch (err) {
//     console.error('Error updating complaint image:', err);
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

async function updateComplaintStatusImage(req, res) {
  let connection;

  try {
    const { compNo, userid } = req.body;
    const fileBuffer = req.file?.buffer;

    if (!compNo || !userid || !fileBuffer) {
      return res.status(400).json({ message: 'Missing required data' });
    }

    connection = await getConnection();

    // Step 1: Get latest complaint status date
    const maxDateResult = await connection.execute(
      `
      SELECT TO_CHAR(MAX(dat_complaintstat_date), 'DD-MON-YYYY HH24:MI:SS') AS maxDate
      FROM crm.aomcm_complaintstat_log
      WHERE num_complaintstat_complno = :compNo
        AND var_complaintstat_insby = :userid
      `,
      { compNo, userid },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    const maxDate = maxDateResult.rows?.[0]?.MAXDATE;

    if (!maxDate) {
      return res.status(404).json({ message: 'No matching complaint log found' });
    }

    // Step 2: Update image BLOB
    await connection.execute(
      `
      UPDATE aomcm_complaintstat_log
      SET blob_complaintstat_image = :blob
      WHERE num_complaintstat_complno = :compNo
        AND var_complaintstat_insby = :userid
        AND dat_complaintstat_date = TO_DATE(:maxDate, 'DD-MON-YYYY HH24:MI:SS')
      `,
      {
        blob: fileBuffer,
        compNo,
        userid,
        maxDate
      },
      { autoCommit: true }
    );

    res.status(200).json({ message: 'Complaint image updated successfully' });

  } catch (err) {
    console.error('Error updating complaint image:', err);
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

module.exports = updateComplaintStatusImage;
