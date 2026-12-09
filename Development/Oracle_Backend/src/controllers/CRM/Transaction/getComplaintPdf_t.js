const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintPdf(req, res) {
  const cmpno = req.query.cmpno;
  const OrgId = req.query.OrgId;

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT blob_complnt_pdf AS image
      FROM crm.aomcm_complaintcom_mas
      WHERE var_complnt_cmplno = :cmpno
        AND num_complaintmast_ulbid = :OrgId
        AND blob_complnt_pdf IS NOT NULL
    `;

    const binds = { cmpno, OrgId };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      fetchInfo: {
        IMAGE: { type: oracledb.BUFFER }
      }
    });

    if (result.rows.length > 0 && result.rows[0].IMAGE) {
      const pdfBuffer = result.rows[0].IMAGE;
      const base64Pdf = pdfBuffer.toString('base64');
      const dataUrl = `data:application/pdf;base64,${base64Pdf}`;

      res.json({ pdfUrl: dataUrl });
    } else {
      res.status(404).json({ message: 'No PDF found for this complaint.' });
    }

  } catch (err) {
    console.error('Error fetching complaint PDF:', err);
    res.status(500).json({ message: 'Internal Server Error' });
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

module.exports = getComplaintPdf;
