// const oracledb = require('oracledb');
// const fs = require('fs').promises;
// const path = require('path');
// const { getConnection } = require('../../../config/database'); // Adjust the path as needed

// const imageStorageDirectory = path.join(__dirname, '..', '..', '..', 'uploads', 'complaint_images'); // Adjust the path as needed

// // Ensure the directory exists on startup
// fs.mkdir(imageStorageDirectory, { recursive: true }).catch(err => {
//     console.error('Error creating image storage directory:', err);
// });

// const getComplaintSummary = async (req, res) => {
//     const { ulbId, complaintNo } = req.query;
//     let connection;

//     try {
//         if (!ulbId || !complaintNo) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'ulbId and complaintNo are required query parameters.'
//             });
//         }

//         connection = await getConnection();

//         const query = `
//             SELECT
//                 var_complnt_email AS email,
//                 num_cmltdet_id,
//                 img_doc_data,
//                 var_doc_type,
//                 TRUNC(dat_cmltdet_insdate) AS cmpldt,
//                 var_complnttyp_type,
//                 var_complsubtype_subtupe,
//                 var_complnt_custname,
//                 var_complnt_address,
//                 var_complnt_complaint,
//                 num_cmltdet_deptid,
//                 deptname,
//                 var_cmltdet_remark,
//                 TRUNC(dat_cmltdet_upddate) AS closdt
//             FROM
//                 crm.aomcm_complaintdetn_def
//             LEFT OUTER JOIN
//                 crm.aomcm_complaintmast_def ON var_complnt_cmplno = var_cmltdet_cmplno
//             LEFT OUTER JOIN
//                 crm.aomcm_complainttype_def ON num_complnttyp_id = num_cmltdet_cmpltypid
//             LEFT OUTER JOIN
//                 crm.aomcm_complaintsubtype_def ON num_complsubtype_id = num_cmltdet_cmplsubtypid
//             LEFT OUTER JOIN
//                 prop.vw_deptconfig ON deptid = num_cmltdet_deptid
//             WHERE
//                 var_cmltdet_cmplno = :complaintNo
//                 AND num_complaintdetn_ulbid = :ulbId
//                 AND ROWNUM = 1
//             ORDER BY
//                 num_cmltdet_id DESC
//         `;

//         const result = await connection.execute(query, {
//             complaintNo,
//             ulbId: parseInt(ulbId)
//         }, {
//             outFormat: oracledb.OUT_FORMAT_OBJECT,
//             fetchInfo: {
//                 "IMG_DOC_DATA": { type: oracledb.BUFFER }
//             }
//         });

//         const row = result.rows[0];

//         if (row) {
//             if (row.IMG_DOC_DATA) {
//                 const mimeType = row.VAR_DOC_TYPE || 'image/jpeg';
//                 const fileExtension = mimeType.split('/')[1] || 'jpg';
//                 const filename = `${complaintNo}_${Date.now()}.${fileExtension}`;
//                 const filePath = path.join(imageStorageDirectory, filename);
//                 const publicImageUrl = `/images/complaints/${filename}`; // URL to access the image

//                 try {
//                     await fs.writeFile(filePath, row.IMG_DOC_DATA);
//                     row.img_doc_url = publicImageUrl;
//                 } catch (error) {
//                     console.error('Error saving image to local storage:', error);
//                     row.img_doc_url = null; // Or handle the error as needed
//                 }
//             } else {
//                 row.img_doc_url = null;
//             }

//             delete row.IMG_DOC_DATA;
//             delete row.VAR_DOC_TYPE;
//         }

//         res.status(200).json({
//             success: true,
//             data: row || {}
//         });

//     } catch (err) {
//         console.error('Error fetching complaint summary:', err);
//         res.status(500).json({
//             success: false,
//             message: 'Internal Server Error',
//             error: err.message
//         });
//     } finally {
//         if (connection) {
//             try {
//                 await connection.close();
//             } catch (closeErr) {
//                 console.error('Error closing connection:', closeErr);
//             }
//         }
//     }
// };
// module.exports = getComplaintSummary;


const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');
async function getComplaintDetails(req, res) {
  const { complaintNo, orgId } = req.query;

  let connection;

  try {
    connection = await getConnection();

    let query = ` 
      SELECT blob_complnt_pdf,
          var_complnt_email AS email, 
          num_cmltdet_id, 
          img_doc_data, 
          var_doc_type, 
          TRUNC(dat_cmltdet_insdate) AS cmpldt, 
          var_complnttyp_type, 
          var_complsubtype_subtupe, 
          var_complnt_custname, 
          var_complnt_address, 
          var_complnt_complaint, 
          num_cmltdet_deptid, 
          deptname, 
          var_cmltdet_remark, 
          TRUNC(dat_cmltdet_upddate) AS closdt
      FROM 
          crm.aomcm_complaintdetn_def 
      LEFT OUTER JOIN 
          crm.aomcm_complaintmast_def ON var_complnt_cmplno = var_cmltdet_cmplno 
      LEFT OUTER JOIN 
          crm.aomcm_complainttype_def ON num_complnttyp_id = num_cmltdet_cmpltypid 
      LEFT OUTER JOIN 
          crm.aomcm_complaintsubtype_def ON num_complsubtype_id = num_cmltdet_cmplsubtypid 
      LEFT OUTER JOIN 
          prop.vw_deptconfig ON deptid = num_cmltdet_deptid 
      WHERE 
          var_cmltdet_cmplno = :complaintNo
          AND num_complaintdetn_ulbid = :orgId
          AND ROWNUM = 1
      ORDER BY 
          num_cmltdet_id DESC
    `;

    const binds = { complaintNo, orgId };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      fetchInfo: {
        "IMG_DOC_DATA": { type: oracledb.BUFFER },
        "BLOB_COMPLNT_PDF": { type: oracledb.BUFFER }
      }
    });

    if (result.rows && result.rows.length > 0) {
      const row = result.rows[0];

      // Convert both binary fields to Base64 if they exist
      if (row.IMG_DOC_DATA) {
        row.IMG_DOC_DATA = Buffer.from(row.IMG_DOC_DATA).toString('base64');
      }

      if (row.BLOB_COMPLNT_PDF) {
        row.BLOB_COMPLNT_PDF = Buffer.from(row.BLOB_COMPLNT_PDF).toString('base64');
      }

      res.status(200).json(row);
    } else {
      res.status(404).json({ message: 'Complaint not found' });
    }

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
module.exports = getComplaintDetails;
