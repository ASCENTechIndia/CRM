const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getRejectedComplaintStatus(req, res) {
  const { cmpno, ulbid } = req.query;

  if (!cmpno || !ulbid) {
    return res.status(400).json({ message: 'cmpno and ulbid are required.' });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        var_user_username AS username,
        TO_CHAR(dat_complaintstat_date, 'dd-MON HH24:MI') AS ComplRegDate,
        var_complaintstat_remark AS status,
        VAR_COMPLAINTSTAT_ACTION AS remark,
        '-' AS action,
        blob_complaintstat_image AS image
      FROM 
        crm.aomcm_complaintStat_log
      LEFT JOIN 
        admins.aoma_user_def 
        ON var_complaintstat_insby = num_user_userid
      LEFT JOIN 
        crm.aomcm_servicestatus_def 
        ON num_servicsts_id = num_complaintstat_complstatid
      WHERE 
        num_complaintstat_complno = :cmpno 
        AND num_complaintstat_ulbid = :ulbid 
        AND var_complaintstat_remark = 'Complaint Rejected'
      ORDER BY 
        dat_complaintstat_date
    `;

    const result = await connection.execute(
      query,
      { cmpno, ulbid },
      {
        outFormat: oracledb.OUT_FORMAT_OBJECT,
        fetchInfo: {
          "IMAGE": { type: oracledb.BUFFER } // Convert BLOB to Buffer
        }
      }
    );

    if (!result.rows || result.rows.length === 0) {
      return res.status(404).json({ message: 'No rejected complaint status found.' });
    }

    const safeRows = result.rows.map(row => {
      const safeRow = { ...row };
      if (safeRow.IMAGE && Buffer.isBuffer(safeRow.IMAGE)) {
        safeRow.IMAGE = `data:image/jpeg;base64,${safeRow.IMAGE.toString('base64')}`;
      }
      return safeRow;
    });

    return res.status(200).json(safeRows);
  } catch (err) {
    console.error('Error fetching rejected complaint status:', err);
    return res.status(500).json({ message: 'Internal Server Error', error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error('Error closing connection:', closeErr);
      }
    }
  }
}

module.exports = getRejectedComplaintStatus;
