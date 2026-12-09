const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintImage(req, res) {
  const { complaintNo, ulbId } = req.query;

  if (!complaintNo || !ulbId) {
    return res.status(400).json({ message: "Missing 'complaintNo' or 'ulbId' in query." });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT img_complnt_picture AS image
      FROM crm.aomcm_complaintmast_def
      WHERE var_complnt_cmplno = :complaintNo
      AND num_complaintmast_ulbid = :ulbId
    `;

    const binds = { complaintNo, ulbId };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      fetchInfo: {
        "IMAGE": { type: oracledb.BUFFER }  // Optional: if it's a BLOB
      }
    });

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Complaint image not found." });
    }

    const imageBuffer = result.rows[0].IMAGE;

    // Optionally return Base64
    const base64Image = imageBuffer?.toString('base64') || null;

    res.status(200).json({ image: base64Image });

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
