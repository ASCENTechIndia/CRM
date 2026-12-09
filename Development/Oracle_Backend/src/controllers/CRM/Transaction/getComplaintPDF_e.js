
const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintPDF(req, res) {
  const { complaintNo, orgId } = req.query;

  if (!complaintNo || !orgId) {
    return res.status(400).json({ message: 'complaintNo and orgId are required' });
  }

  let connection;

  try {
    // Log the inputs to confirm they are received correctly
    console.log('Received complaintNo:', complaintNo);
    console.log('Received orgId:', orgId);

    connection = await getConnection();

    const query = `
      SELECT BLOB_COMPLNT_PDF AS image
      FROM crm.aomcm_complaintmast_def
      WHERE var_complnt_cmplno = :complaintNo
        AND num_complaintmast_ulbid = :orgId
    `;

    const result = await connection.execute(
      query,
      {
        complaintNo,
        orgId: orgId,
      },
      { fetchInfo: { "IMAGE": { type: oracledb.BUFFER } } } // Map BLOB to Buffer
    );

    // Log the query result to ensure we have data
    console.log('Query result:', result.rows);

    if (result.rows.length === 0 || !result.rows[0][0]) {
      console.log('PDF not found in the database');
      return res.status(404).json({ message: 'PDF not found' });
    }

    // Extract the BLOB (Buffer) from the result
    const pdfBuffer = result.rows[0][0];

    // Check if the buffer is valid and not empty
    if (!pdfBuffer || pdfBuffer.length === 0) {
      console.log('Error: BLOB is empty or invalid.');
      return res.status(500).json({ message: 'Error retrieving PDF from database' });
    }

    // Convert the BLOB (Buffer) to base64 string
    const base64PDF = pdfBuffer.toString('base64');

    // Log base64PDF to ensure it's a valid string
    console.log('Base64 PDF:', base64PDF.substring(0, 100) + '...'); // Log first 100 characters of the base64 string

    // Send base64-encoded PDF in JSON response
    return res.status(200).json({
      message: 'Complaint PDF found',
      complaintNo,
      pdf: base64PDF
    });

  } catch (err) {
    console.error('Error retrieving complaint PDF:', err);
    return res.status(500).json({ message: 'Internal server error', error: err.message });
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

module.exports = getComplaintPDF;
