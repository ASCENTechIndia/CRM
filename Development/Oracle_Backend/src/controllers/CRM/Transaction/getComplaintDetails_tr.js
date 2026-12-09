// const oracledb = require('oracledb');
// const { getConnection } = require('../../../config/database');

// async function getComplaintDetails(req, res) {
//     const { complaintNo,orgId } = req.query;
//   let connection;

//   try {
//     connection = await getConnection();

//     const query = `
//       SELECT var_complnt_cmplno cmplno,
//              TO_CHAR(dat_complnt_insdate, 'dd-MM-yyyy HH24:MI:SS') complaintDt,
//              var_complnt_custname custname,
//              num_complnt_custcntno custcntno,
//              var_complnt_email email,
//              var_complnt_landmark landmark,
//              deptname dept_name,
//              var_complnttyp_type complnttyp,
//              var_complsubtype_subtupe complsubtype,
//              var_complnt_complaint compl_desc,
//              var_complnt_address address,
//              img_complnt_picture image,
//              var_complnt_latitude latitude,
//              var_complnt_longitude longitude
//       FROM crm.aomcm_complaintmast_def
//       INNER JOIN prop.vw_deptconfig 
//           ON num_complnt_deptid = deptid 
//           AND num_complaintmast_ulbid = ulbid
//       INNER JOIN crm.aomcm_complainttype_def 
//           ON num_complnt_cmplttypeid = num_complnttyp_id 
//           AND var_complnttyp_deptid = deptid
//       INNER JOIN crm.aomcm_complaintsubtype_def 
//           ON num_complnt_cmplsubtypid = num_complsubtype_id  
//           AND num_complaintsubtype_ulbid = ulbid 
//           AND num_complsubtype_compltypid = num_complnttyp_id
//       WHERE var_complnt_cmplno = :complaintNo
//         AND num_complaintmast_ulbid = :orgId
//       ORDER BY dat_complnt_insdate DESC
//     `;

//     const result = await connection.execute(
//       query,
//       { 
//         complaintNo: complaintNo,  
//         orgId: orgId                 
//       },
//       { outFormat: oracledb.OUT_FORMAT_OBJECT }
//     );
//     console.log(result)
//     res.status(200).json(result.rows);

//   } catch (err) {
//     console.error('Error fetching complaint details:', err);
//     res.status(500).json({ message: 'Internal Server Error', error: err.message });
//   } finally {
//     if (connection) {
//       try {
//         await connection.close();
//       } catch (closeErr) {
//         console.error('Error closing DB connection:', closeErr);
//       }
//     }
//   }
// }

// module.exports = getComplaintDetails;

const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintDetails(req, res) {
  const { complaintNo, orgId } = req.query;
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT var_complnt_cmplno cmplno,
             TO_CHAR(dat_complnt_insdate, 'dd-MM-yyyy HH24:MI:SS') complaintDt,
             var_complnt_custname custname,
             num_complnt_custcntno custcntno,
             var_complnt_email email,
             var_complnt_landmark landmark,
             deptname dept_name,
             var_complnttyp_type complnttyp,
             var_complsubtype_subtupe complsubtype,
             var_complnt_complaint compl_desc,
             var_complnt_address address,
             img_complnt_picture image,
             var_complnt_latitude latitude,
             var_complnt_longitude longitude
      FROM crm.aomcm_complaintmast_def
      INNER JOIN prop.vw_deptconfig 
          ON num_complnt_deptid = deptid 
          AND num_complaintmast_ulbid = ulbid
      INNER JOIN crm.aomcm_complainttype_def 
          ON num_complnt_cmplttypeid = num_complnttyp_id 
          AND var_complnttyp_deptid = deptid
      INNER JOIN crm.aomcm_complaintsubtype_def 
          ON num_complnt_cmplsubtypid = num_complsubtype_id  
          AND num_complaintsubtype_ulbid = ulbid 
          AND num_complsubtype_compltypid = num_complnttyp_id
      WHERE var_complnt_cmplno = :complaintNo
        AND num_complaintmast_ulbid = :orgId
      ORDER BY dat_complnt_insdate DESC
    `;

    const result = await connection.execute(
      query,
      { complaintNo, orgId },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    const rows = result.rows;

    for (const row of rows) {
      if (row.IMAGE) {
        const lob = row.IMAGE;
        row.IMAGE = await lobToBase64(lob);
      }
    }

    res.status(200).json(rows);
  } catch (err) {
    console.error('Error fetching complaint details:', err);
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

// Helper function to convert BLOB to base64 string
function lobToBase64(lob) {
  return new Promise((resolve, reject) => {
    let data = Buffer.alloc(0);
    lob.on('data', chunk => {
      data = Buffer.concat([data, chunk]);
    });
    lob.on('end', () => {
      resolve(data.toString('base64'));
    });
    lob.on('error', err => {
      reject(err);
    });
  });
}

module.exports = getComplaintDetails;
