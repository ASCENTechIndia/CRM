const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

const getComplaintDetailsByCurrentStatus = async (req, res) => {
  let connection;

  try {
    const { ulbId, complaintNo, currentStatus } = req.query;

    if (!ulbId || !complaintNo || !currentStatus) {
      return res.status(400).json({
        success: false,
        message: 'ulbId, complaintNo, and currentStatus are required query parameters.'
      });
    }

    connection = await getConnection();

    const query = `
      SELECT 
          a.var_complnt_currentstatus, 
          b.num_cmltdet_desgid, 
          b.num_cmltdet_assgnuserid, 
          b.dat_cmltdet_srvclasgdt
      FROM 
          crm.aomcm_complaintmast_def a
      INNER JOIN 
          crm.aomcm_complaintdetn_def b 
          ON b.var_cmltdet_cmplno = a.var_complnt_cmplno
      WHERE 
          a.var_complnt_currentstatus = :currentStatus
          AND a.var_complnt_cmplno = :complaintNo
          AND a.num_complaintmast_ulbid = :ulbId
      ORDER BY 
          b.dat_cmltdet_insdate DESC
    `;

    const result = await connection.execute(query, {
      currentStatus,
      complaintNo,
      ulbId: parseInt(ulbId)
    }, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json({ success: true, data: result.rows });

  } catch (err) {
    console.error('Error fetching complaint details:', err);
    res.status(500).json({ success: false, message: 'Internal Server Error', error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error('Error closing connection:', closeErr);
      }
    }
  }
};

module.exports = getComplaintDetailsByCurrentStatus;
