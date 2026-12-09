const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintImage(req, res) {
  const cmpno = req.query.cmpno;
  const OrgId = req.query.OrgId;

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT img_complnt_picture AS image
      FROM crm.aomcm_complaintcom_mas
      WHERE var_complnt_cmplno = :cmpno
        AND num_complaintmast_ulbid = :OrgId
        AND img_complnt_picture IS NOT NULL
    `;

    const binds = { cmpno, OrgId };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      fetchInfo: {
        IMAGE: { type: oracledb.BUFFER }
      }
    });

    if (result.rows.length > 0 && result.rows[0].IMAGE) {
      const imgBuffer = result.rows[0].IMAGE;
      const base64Image = imgBuffer.toString('base64');

      // You can adjust the MIME type based on actual image format (e.g., image/jpeg, image/png)
      const dataUrl = `data:image/jpeg;base64,${base64Image}`;

      res.json({ imageUrl: dataUrl });
    } else {
      res.status(404).json({ message: 'No image found for this complaint.' });
    }

  } catch (err) {
    console.error('Error fetching complaint image:', err);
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

module.exports = getComplaintImage;
