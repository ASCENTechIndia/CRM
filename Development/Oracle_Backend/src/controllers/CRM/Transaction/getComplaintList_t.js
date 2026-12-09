// const oracledb = require('oracledb');
// const { getConnection } = require('../../../config/database');

// async function getComplaintList(req, res) {
//   const {
//     orgId,
//     prabhagId,
//     userCode,
//     deptId,
//     complaintNo // optional filter
//   } = req.query;

//   let connection;

//   try {
//     connection = await getConnection();

//     let query = `
//       SELECT 
//         var_complnttyp_type,
//         var_complsubtype_subtupe,
//         num_complnt_authorizeusrid,
//         MAX(num_cmltdet_id) AS num_cmltdet_id,
//         var_cmltdet_cmplno,
//         num_cmltdet_deptid,
//         num_cmltdet_desgid,
//         num_cmltdet_assgnuserid,
//         var_complnt_complaint,
//         var_complnt_custname,
//         num_complnt_custcntno,
//         num_cmltdet_cmpltypid,
//         num_cmltdet_cmplsubtypid,
//         dat_cmltdet_srvclasgdt,
//         dat_cmltdet_srvclatddt,
//         var_cmltdet_srvclstatu,
//         var_servicsts_name,
//         deptname,
//         desig_ename,
//         VAR_COMPLNT_IMG_RELATIVE,
//         VAR_COMPLNT_IMG_ABSOLUTE,
//         VAR_COMPLNT_LOCATION,
//         var_complnt_complaintentrytype,
//         var_complnt_custname,
//         var_complnttyp_type,
//         var_complsubtype_subtupe,
//         dat_complnt_insdate
//       FROM 
//         aomcm_complaintdetn_def
//       INNER JOIN aomcm_servicestatus_def 
//         ON var_cmltdet_srvclstatu = var_servicsts_code
//       INNER JOIN aomcm_complaintmast_def a 
//         ON VAR_CMLTDET_CMPLNO = VAR_COMPLNT_CMPLNO 
//         AND num_complaintdetn_ulbid = num_complaintmast_ulbid
//       INNER JOIN prop.vw_deptconfig dept 
//         ON dept.deptid = num_cmltdet_deptid 
//         AND num_complaintdetn_ulbid = dept.ulbid
//       INNER JOIN prop.vw_desigconfig deg 
//         ON desig_id = num_cmltdet_desgid 
//         AND deg.ulbid = dept.ulbid
//       INNER JOIN aomcm_complainttype_def 
//         ON num_cmltdet_cmpltypid = num_complnttyp_id 
//         AND var_complnttyp_deptid = dept.deptid
//       INNER JOIN aomcm_complaintsubtype_def 
//         ON num_cmltdet_cmplsubtypid = num_complsubtype_id  
//         AND num_complsubtype_compltypid = num_complnttyp_id
//       WHERE 
//         num_complaintdetn_ulbid = :orgId AND
//         num_complnt_prabhagid = :prabhagId AND
//         var_cmltdet_srvclstatu IN ('AU', 'PD') AND 
//         var_complnt_checkedstatus = 'Y' AND 
//         var_complnt_currentstatus <> 'CL' AND
//         num_cmltdet_deptid = :deptId AND 
//         num_cmltdet_assgnuserid = :userCode
//     `;

//     if (complaintNo) {
//       query += ` AND var_cmltdet_cmplno = :complaintNo`;
//     }

//     query += `
//       GROUP BY 
//         var_complnttyp_type,
//         var_complsubtype_subtupe,
//         num_complnt_authorizeusrid,
//         var_cmltdet_cmplno,
//         num_cmltdet_deptid,
//         num_cmltdet_desgid,
//         num_cmltdet_assgnuserid,
//         var_complnt_complaint,
//         var_complnt_custname,
//         num_complnt_custcntno,
//         num_cmltdet_cmpltypid,
//         num_cmltdet_cmplsubtypid,
//         dat_cmltdet_srvclasgdt,
//         dat_cmltdet_srvclatddt,
//         var_cmltdet_srvclstatu,
//         var_servicsts_name,
//         deptname,
//         desig_ename,
//         VAR_COMPLNT_IMG_RELATIVE,
//         VAR_COMPLNT_IMG_ABSOLUTE,
//         VAR_COMPLNT_LOCATION,
//         var_complnt_complaintentrytype,
//         var_complnt_custname,
//         var_complnttyp_type,
//         var_complsubtype_subtupe,
//         dat_complnt_insdate
//       ORDER BY 
//         dat_complnt_insdate DESC
//     `;

//     const bindVars = {
//       orgId,
//       prabhagId,
//       userCode,
//       deptId,
//       complaintNo: complaintNo || undefined
//     };

//     const result = await connection.execute(
//       query,
//       bindVars,
//       { outFormat: oracledb.OUT_FORMAT_OBJECT }
//     );

//     res.status(200).json(result.rows);
//   } catch (err) {
//     console.error('Error fetching complaint list:', err);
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

// module.exports = getComplaintList;



const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintList(req, res) {
  const {
    orgId,
    prabhagId,
    userCode,
    deptId,
    complaintNo // optional filter
  } = req.query;

  let connection;

  try {
    connection = await getConnection();

    let query = `
      SELECT 
        var_complnttyp_type,
        var_complsubtype_subtupe,
        num_complnt_authorizeusrid,
        MAX(num_cmltdet_id) AS num_cmltdet_id,
        var_cmltdet_cmplno,
        num_cmltdet_deptid,
        num_cmltdet_desgid,
        num_cmltdet_assgnuserid,
        var_complnt_complaint,
        var_complnt_custname,
        num_complnt_custcntno,
        num_cmltdet_cmpltypid,
        num_cmltdet_cmplsubtypid,
        dat_cmltdet_srvclasgdt,
        dat_cmltdet_srvclatddt,
        var_cmltdet_srvclstatu,
        var_servicsts_name,
        deptname,
        desig_ename,
        VAR_COMPLNT_IMG_RELATIVE,
        VAR_COMPLNT_IMG_ABSOLUTE,
        VAR_COMPLNT_LOCATION,
        var_complnt_complaintentrytype,
        var_complnt_custname,
        var_complnttyp_type,
        var_complsubtype_subtupe,
        dat_complnt_insdate
      FROM 
        aomcm_complaintdetn_def
      INNER JOIN aomcm_servicestatus_def 
        ON var_cmltdet_srvclstatu = var_servicsts_code
      INNER JOIN aomcm_complaintmast_def a 
        ON VAR_CMLTDET_CMPLNO = VAR_COMPLNT_CMPLNO 
        AND num_complaintdetn_ulbid = num_complaintmast_ulbid
      INNER JOIN prop.vw_deptconfig dept 
        ON dept.deptid = num_cmltdet_deptid 
        AND num_complaintdetn_ulbid = dept.ulbid
      INNER JOIN prop.vw_desigconfig deg 
        ON desig_id = num_cmltdet_desgid 
        AND deg.ulbid = dept.ulbid
      INNER JOIN aomcm_complainttype_def 
        ON num_cmltdet_cmpltypid = num_complnttyp_id 
        AND var_complnttyp_deptid = dept.deptid
      INNER JOIN aomcm_complaintsubtype_def 
        ON num_cmltdet_cmplsubtypid = num_complsubtype_id  
        AND num_complsubtype_compltypid = num_complnttyp_id
      WHERE 
        num_complaintdetn_ulbid = :orgId AND
        num_complnt_prabhagid = :prabhagId AND
        var_cmltdet_srvclstatu IN ('AU', 'PD') AND 
        var_complnt_checkedstatus = 'Y' AND 
        var_complnt_currentstatus <> 'CL' AND
        num_cmltdet_deptid = :deptId AND 
        num_cmltdet_assgnuserid = :userCode
    `;

    const bindVars = {
      orgId,
      prabhagId,
      userCode,
      deptId
    };

    if (complaintNo) {
      query += ` AND var_cmltdet_cmplno = :complaintNo`;
      bindVars.complaintNo = complaintNo;
    }

    query += `
      GROUP BY 
        var_complnttyp_type,
        var_complsubtype_subtupe,
        num_complnt_authorizeusrid,
        var_cmltdet_cmplno,
        num_cmltdet_deptid,
        num_cmltdet_desgid,
        num_cmltdet_assgnuserid,
        var_complnt_complaint,
        var_complnt_custname,
        num_complnt_custcntno,
        num_cmltdet_cmpltypid,
        num_cmltdet_cmplsubtypid,
        dat_cmltdet_srvclasgdt,
        dat_cmltdet_srvclatddt,
        var_cmltdet_srvclstatu,
        var_servicsts_name,
        deptname,
        desig_ename,
        VAR_COMPLNT_IMG_RELATIVE,
        VAR_COMPLNT_IMG_ABSOLUTE,
        VAR_COMPLNT_LOCATION,
        var_complnt_complaintentrytype,
        var_complnt_custname,
        var_complnttyp_type,
        var_complsubtype_subtupe,
        dat_complnt_insdate
      ORDER BY 
        dat_complnt_insdate DESC
    `;

    const result = await connection.execute(
      query,
      bindVars,
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching complaint list:', err);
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

module.exports = getComplaintList;
