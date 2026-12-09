const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

const getLatestComplaintStatus = async (req, res) => {
  let connection;

  try {
    const { ulbId, complaintNo } = req.query;

    if (!ulbId || !complaintNo) {
      return res.status(400).json({
        success: false,
        message: 'ulbId and complaintNo are required query parameters.'
      });
    }

    connection = await getConnection();

    const query = `
      SELECT 
          var_complnt_currentstatus,
          num_cmltdet_desgid,
          num_cmltdet_assgnuserid,
          dat_cmltdet_srvclasgdt,
          var_cmltdet_srvclstatu
      FROM 
          (
              SELECT *
              FROM 
                  (
                      SELECT 
                          a.var_complnt_currentstatus,
                          b.num_cmltdet_desgid,
                          b.num_cmltdet_assgnuserid,
                          b.dat_cmltdet_srvclasgdt,
                          b.var_cmltdet_srvclstatu
                      FROM 
                          crm.aomcm_complaintmast_def a
                      INNER JOIN 
                          crm.aomcm_complaintdetn_def b
                          ON b.var_cmltdet_cmplno = a.var_complnt_cmplno
                      WHERE 
                          a.var_complnt_currentstatus = 'WA'
                          AND a.var_complnt_cmplno = :complaintNo
                          AND a.num_complaintmast_ulbid = :ulbId
                      ORDER BY 
                          b.dat_cmltdet_insdate DESC
                  ) c
              WHERE ROWNUM = 1
          ) c
      WHERE 
          var_cmltdet_srvclstatu IN ('PD', 'CL')
    `;

    const result = await connection.execute(query, {
      complaintNo,
      ulbId: parseInt(ulbId)
    }, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json({ success: true, data: result.rows });

  } catch (err) {
    console.error('Error executing query:', err);
    res.status(500).json({
      success: false,
      message: 'Internal Server Error',
      error: err.message
    });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error('Error closing Oracle connection:', closeErr);
      }
    }
  }
};

module.exports = getLatestComplaintStatus;
