const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintImage(req, res) {
  let connection;

  try {
    const { CompNo, OrgId } = req.query;

    connection = await getConnection();

    const query = `
      SELECT img_complnt_picture AS image
      FROM crm.aomcm_complaintmast_def
      WHERE var_complnt_cmplno = :CompNo
        AND num_complaintmast_ulbid = :OrgId
    `;

    const result = await connection.execute(query, { CompNo, OrgId }, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      fetchInfo: {
        IMAGE: { type: oracledb.BUFFER } // Tell Oracle to return BLOB as Buffer
      }
    });

    if (result.rows.length > 0) {
      const imageBuffer = result.rows[0].IMAGE;

      if (imageBuffer && Buffer.isBuffer(imageBuffer)) {
        const base64Image = `data:image/jpeg;base64,${imageBuffer.toString('base64')}`;
        res.status(200).json({ image: base64Image });
      } else {
        res.status(404).json({ message: "Image data not available or invalid" });
      }
    } else {
      res.status(404).json({ message: "Image not found" });
    }

  } catch (err) {
    console.error("Error fetching complaint image:", err);
    res.status(500).json({ message: "Internal Server Error", error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing DB connection:", closeErr);
      }
    }
  }
}

module.exports = getComplaintImage;
