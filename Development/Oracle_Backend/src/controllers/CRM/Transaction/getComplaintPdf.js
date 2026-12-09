// const oracledb = require('oracledb');
// const { getConnection } = require('../../../config/database');

// async function getComplaintPdf(req, res) {
//   let connection;

//   try {
//     const { ComplaintNo, OrgId } = req.query;

//     connection = await getConnection();

//     const query = `
//       SELECT BLOB_COMPLNT_PDF AS image
//       FROM crm.aomcm_complaintmast_def
//       WHERE var_complnt_cmplno = :ComplaintNo
//         AND num_complaintmast_ulbid = :OrgId
//     `;

//     const result = await connection.execute(query, { ComplaintNo, OrgId }, {
//       outFormat: oracledb.OUT_FORMAT_OBJECT,
//       blobAsBuffer: true
//     });

//     if (result.rows.length > 0) {
//       const pdfBuffer = result.rows[0].IMAGE;

//      // res.setHeader('Content-Type', 'application/pdf');
//      // res.setHeader('Content-Disposition', 'inline; filename=complaint.pdf');
//       res.status(200).send(pdfBuffer);
//     } else {
//       res.status(404).json({ message: "PDF not found" });
//     }

//   } catch (err) {
//     console.error("Error fetching complaint PDF:", err.message);
    
//     // Only send minimal safe data to avoid circular references
//     res.status(500).json({
//       message: "Internal Server Error",
//       error: err.message
//     });

//   } finally {
//     if (connection) {
//       try {
//         await connection.close();
//       } catch (closeErr) {
//         console.error("Error closing DB connection:", closeErr.message);
//         // Do not send response again in finally block
//       }
//     }
//   }
// }

// module.exports = getComplaintPdf;

const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintPdfBase64(req, res) {
  let connection;

  try {
    const { ComplaintNo, OrgId } = req.query;

    if (!ComplaintNo || !OrgId) {
      return res.status(400).json({ message: "Missing ComplaintNo or OrgId in query parameters." });
    }

    connection = await getConnection();

    const query = `
      SELECT BLOB_COMPLNT_PDF AS image
      FROM crm.aomcm_complaintmast_def
      WHERE var_complnt_cmplno = :ComplaintNo
        AND num_complaintmast_ulbid = :OrgId
    `;

    const result = await connection.execute(query, { ComplaintNo, OrgId }, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      fetchInfo: { "IMAGE": { type: oracledb.BUFFER } } // Fetch BLOB as Buffer
    });

    if (result.rows.length > 0 && result.rows[0].IMAGE) {
      const pdfBuffer = result.rows[0].IMAGE;
      const base64Pdf = pdfBuffer.toString('base64');
      const dataUrl = `data:application/pdf;base64,${base64Pdf}`;

      return res.status(200).json({
        success: true,
        complaintNo: ComplaintNo,
        orgId: OrgId,
        pdfBase64: dataUrl
      });
    } else {
      return res.status(404).json({
        success: false,
        message: "No PDF found for the complaint.",
        complaintNo: ComplaintNo,
        orgId: OrgId
      });
    }

  } catch (err) {
    console.error("Error fetching complaint PDF as base64:", err.stack || err);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: err.message || "Unexpected error"
    });

  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing DB connection:", closeErr.stack || closeErr);
      }
    }
  }
}

module.exports = getComplaintPdfBase64;
