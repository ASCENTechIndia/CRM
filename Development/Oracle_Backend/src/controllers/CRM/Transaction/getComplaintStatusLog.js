const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintStatusLog(req, res) {
  const { complaintNo, orgId } = req.query;
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT var_user_username AS username,
             TO_CHAR(dat_complaintstat_date, 'dd-MON HH24:MI') AS complregdate,
             var_complaintstat_remark AS status,
             var_complaintstat_action AS remark,
             '-' AS action,
             blob_complaintstat_image AS image
      FROM crm.aomcm_complaintstat_log
      LEFT JOIN admins.aoma_user_def
          ON var_complaintstat_insby = num_user_userid
      LEFT JOIN crm.aomcm_servicestatus_def
          ON num_servicsts_id = num_complaintstat_complstatid
      WHERE num_complaintstat_complno = :complaintNo
        AND num_complaintstat_ulbid = :orgId
      ORDER BY dat_complaintstat_date
    `;

    const result = await connection.execute(
      query,
      { complaintNo, orgId },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    // Convert LOBs to base64 manually
    const rowsWithBase64 = await Promise.all(result.rows.map(row => {
      return new Promise((resolve, reject) => {
        if (row.IMAGE && typeof row.IMAGE === 'object' && typeof row.IMAGE.on === 'function') {
          let buffer = Buffer.alloc(0);

          row.IMAGE.on('data', chunk => {
            buffer = Buffer.concat([buffer, chunk]);
          });

          row.IMAGE.on('end', () => {
            resolve({
              username: row.USERNAME,
              complregdate: row.COMPLREGDATE,
              status: row.STATUS,
              remark: row.REMARK,
              action: row.ACTION,
              image: `data:image/jpeg;base64,${buffer.toString('base64')}`, // or image/png
            });
          });

          row.IMAGE.on('error', err => {
            console.error('LOB read error:', err);
            resolve({
              username: row.USERNAME,
              complregdate: row.COMPLREGDATE,
              status: row.STATUS,
              remark: row.REMARK,
              action: row.ACTION,
              image: null,
            });
          });
        } else {
          // No image
          resolve({
            username: row.USERNAME,
            complregdate: row.COMPLREGDATE,
            status: row.STATUS,
            remark: row.REMARK,
            action: row.ACTION,
            image: null,
          });
        }
      });
    }));

    res.status(200).json(rowsWithBase64);

  } catch (err) {
    console.error('Error fetching complaint status log:', err);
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

module.exports = getComplaintStatusLog;
