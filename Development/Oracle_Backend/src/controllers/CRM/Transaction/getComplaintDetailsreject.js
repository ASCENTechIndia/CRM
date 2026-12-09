const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintDetails(req, res) {
  const { cmpno, ulbid } = req.query;

  if (!cmpno || !ulbid) {
    return res.status(400).json({ message: 'cmpno and ulbid are required.' });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        var_complnt_cmplno AS cmplno,
        TO_CHAR(dat_complnt_insdate, 'dd-MM-yyyy HH24:MI:SS') AS complaintDt,
        var_complnt_custname AS custname,
        num_complnt_custcntno AS custcntno,
        var_complnt_email AS email,
        var_complnt_landmark AS landmark,
        deptname AS dept_name,
        var_complnttyp_type AS complnttyp,
        var_complsubtype_subtupe AS complsubtype,
        var_complnt_complaint AS compl_desc,
        var_complnt_address AS address,
        img_complnt_picture AS image,
        var_complnt_latitude AS latitude,
        var_complnt_longitude AS longitude
      FROM 
        crm.aomcm_complaintmast_def
      INNER JOIN 
        prop.vw_deptconfig 
        ON num_complnt_deptid = deptid AND num_complaintmast_ulbid = ulbid
      LEFT JOIN 
        crm.aomcm_complainttype_def 
        ON num_complnt_cmplttypeid = num_complnttyp_id AND var_complnttyp_deptid = deptid
      LEFT JOIN 
        crm.aomcm_complaintsubtype_def 
        ON num_complnt_cmplsubtypid = num_complsubtype_id AND num_complaintsubtype_ulbid = ulbid AND num_complsubtype_compltypid = num_complnttyp_id
      WHERE 
        var_complnt_cmplno = :cmpno 
        AND num_complaintmast_ulbid = :ulbid
      ORDER BY 
        dat_complnt_insdate DESC
    `;

    const result = await connection.execute(
      query,
      { cmpno, ulbid },
      {
        outFormat: oracledb.OUT_FORMAT_OBJECT,
        fetchInfo: {
          "IMAGE": { type: oracledb.BUFFER } // Important: Convert BLOB to Buffer
        }
      }
    );

    if (!result.rows || result.rows.length === 0) {
      return res.status(404).json({ message: 'No complaint found.' });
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
    console.error('Error fetching complaint details:', err);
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

module.exports = getComplaintDetails;
