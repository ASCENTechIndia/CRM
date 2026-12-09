const oracledb = require("oracledb");
const { getConnection } = require("../../../config/database");

const getComplaintList = async (req, res) => {
  let connection;
  try {
    const {
      orgId,
      userDepId,
      userCode,
      dptConfig,
      txtSearch,
      prabhagIds,
      selectedPrabhag, // single selected prabhag
    } = req.body;
    console.log(req.body);
    if (!orgId) {
      return res
        .status(400)
        .json({ success: false, message: "Org ID is required" });
    }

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
        VAR_CMLTDET_CRMTYPE,
        var_servicsts_name,
        deptname,
        desig_ename,
        VAR_COMPLNT_IMG_RELATIVE,
        VAR_COMPLNT_IMG_ABSOLUTE,
        VAR_COMPLNT_LOCATION,
        var_complnt_complaintentrytype,
        dat_complnt_insdate,
        var_sourcemst_source
      FROM aomcm_complaintdetn_def
      INNER JOIN aomcm_servicestatus_def ON var_cmltdet_srvclstatu = var_servicsts_code
      INNER JOIN aomcm_complaintmast_def a ON VAR_CMLTDET_CMPLNO = VAR_COMPLNT_CMPLNO
        AND num_complaintdetn_ulbid = num_complaintmast_ulbid
      INNER JOIN prop.vw_deptconfig dept ON dept.deptid = num_cmltdet_deptid
        AND num_complaintdetn_ulbid = dept.ulbid
      INNER JOIN prop.vw_desigconfig deg ON deg.desig_id = num_cmltdet_desgid
        AND deg.ulbid = dept.ulbid
      INNER JOIN aomcm_complainttype_def ON num_cmltdet_cmpltypid = num_complnttyp_id
      INNER JOIN aomcm_complaintsubtype_def ON num_cmltdet_cmplsubtypid = num_complsubtype_id
        AND num_complsubtype_compltypid = num_complnttyp_id
      LEFT JOIN aomcm_source_mst ON var_sourcemst_code = var_complnt_sourceid
      WHERE num_complaintdetn_ulbid = :orgId
    `;

    const binds = { orgId };

    if (txtSearch) {
      query += " AND var_cmltdet_cmplno = :txtSearch";
      binds.txtSearch = txtSearch;
    }

    if (selectedPrabhag && selectedPrabhag !== "-1") {
      query += " AND num_complnt_prabhagid = :selectedPrabhag";
      binds.selectedPrabhag = selectedPrabhag;
    } else if (prabhagIds && prabhagIds.length > 0) {
      query += ` AND num_complnt_prabhagid IN (${prabhagIds.map((_, i) => `:prabhag${i}`).join(",")})`;
      prabhagIds.forEach((id, i) => {
        binds[`prabhag${i}`] = id;
      });
    }

    query += `
      AND var_cmltdet_srvclstatu IN ('AU', 'PD')
      AND var_complnt_checkedstatus = 'Y'
      AND var_complnt_currentstatus <> 'CL'
    `;

    if (dptConfig) {
      query += ` AND dept.deptid IN (${dptConfig
        .split(",")
        .map((_, i) => `:dpt${i}`)
        .join(",")})`;
      dptConfig.split(",").forEach((id, i) => {
        binds[`dpt${i}`] = id;
      });
    } else if (userDepId !== "27") {
      query +=
        " AND num_cmltdet_deptid = :userDepId AND num_cmltdet_assgnuserid = :userCode";
      binds.userDepId = userDepId;
      binds.userCode = userCode;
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
        VAR_CMLTDET_CRMTYPE,
        var_servicsts_name,
        deptname,
        desig_ename,
        VAR_COMPLNT_IMG_RELATIVE,
        VAR_COMPLNT_IMG_ABSOLUTE,
        VAR_COMPLNT_LOCATION,
        var_complnt_complaintentrytype,
        dat_complnt_insdate,
        var_sourcemst_source
      ORDER BY dat_complnt_insdate DESC
    `;

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    if (result.rows.length > 0) {
      res.status(200).json({ success: true, data: result.rows });
    } else {
      res.status(200).json({ success: false, message: "No complaints found." });
    }
  } catch (err) {
    console.error("Error in getComplaintStatusGrid:", err);
    res
      .status(500)
      .json({ success: false, message: "Server Error", error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Connection close error:", err);
      }
    }
  }
};

module.exports = getComplaintList;
