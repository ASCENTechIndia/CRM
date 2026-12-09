const oracledb = require("oracledb");
const { getConnection } = require("../../../config/database");

const getComplaintStatusLog = async (req, res) => {
  let connection;
  try {
    const { complaintNo, ulbId } = req.query;

    if (!complaintNo || !ulbId) {
      return res.status(400).json({
        success: false,
        message: "complaintNo and ulbId are required parameters.",
      });
    }

    connection = await getConnection();

    const query = `
      SELECT 
        num_complaintstat_complno,
        num_complaintstat_ulbid,
        num_complaintstat_ulbid,
        var_user_username AS username,
        TO_CHAR(dat_complaintstat_date, 'dd-MON HH24:MI') AS ComplRegDate,
        var_complaintstat_remark AS Status,
        var_complaintstat_action AS remark,
        '-' AS action
      FROM aomcm_complaintStat_log
      LEFT JOIN admins.aoma_user_def 
        ON var_complaintstat_insby = num_user_userid
      LEFT JOIN aomcm_servicestatus_def 
        ON num_servicsts_id = num_complaintstat_complstatid
      WHERE num_complaintstat_complno = :complaintNo
        AND num_complaintstat_ulbid = :ulbId
      ORDER BY dat_complaintstat_date
    `;

    const binds = {
      complaintNo,
      ulbId
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json({
      success: true,
      data: result.rows
    });

  } catch (error) {
    console.error("Error fetching complaint status log:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error."
    });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Error closing connection:", err);
      }
    }
  }
};

module.exports = getComplaintStatusLog;
