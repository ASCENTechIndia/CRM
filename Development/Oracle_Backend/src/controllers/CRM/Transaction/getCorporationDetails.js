const oracledb = require("oracledb");
const { getConnection } = require("../../../config/database");

async function getCorporationDetails(req, res) {
  const { ulbid } = req.query;

  // Validation
  if (!ulbid) {
    return res.status(400).json({
      message: "Missing required query parameter: ulbid",
    });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        var_corporation_name AS corporationName, 
        blob_corporation_img AS corporationLogo 
      FROM 
        admins.aoma_corporation_mas 
      WHERE 
        num_corporation_id = :ulbid
    `;

    const binds = { ulbid };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      fetchInfo: {
        CORPORATIONLOGO: { type: oracledb.BUFFER } // Get blob as Buffer
      }
    });

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Corporation not found" });
    }

    const { CORPORATIONNAME, CORPORATIONLOGO } = result.rows[0];

    let imageBase64 = null;
    if (CORPORATIONLOGO) {
      const mimeType = "image/png"; // adjust based on actual image type
      imageBase64 = `data:${mimeType};base64,${CORPORATIONLOGO.toString("base64")}`;
    }

    res.status(200).json({
      corporationName: CORPORATIONNAME,
      corporationLogo: imageBase64,
    });
  } catch (err) {
    console.error("Error fetching corporation details:", err);
    res.status(500).json({
      message: "Internal Server Error",
      error: err.message,
    });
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

module.exports = getCorporationDetails;
