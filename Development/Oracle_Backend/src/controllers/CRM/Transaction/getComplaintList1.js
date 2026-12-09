const oracledb = require("oracledb");
const { getConnection } = require("../../../config/database");

const getComplaintList = async (req, res) => {
  let connection;
  try {
    const { complaintNo, mobileNo, ulbId } = req.query;

    connection = await getConnection();

    let baseFilters = "";
    const binds = {};

    if (complaintNo) {
      baseFilters += " AND var_complnt_cmplno = :complaintNo";
      binds.complaintNo = complaintNo;
    }

    if (mobileNo) {
      baseFilters += " AND num_complnt_custcntno = :mobileNo";
      binds.mobileNo = mobileNo;
    }

    if (ulbId) {
      baseFilters += " AND num_complaintmast_ulbid = :ulbId";
      binds.ulbId = ulbId;
    }

    const query = `
      SELECT 
        cmplno,
        custcntno,
        complaint,
        status,
        complainttype,
        complaintsubtype,
        cmplregdate
      FROM (
        -- Pending or Completed Complaints
        SELECT 
          var_complnt_cmplno AS cmplno,
          num_complnt_custcntno AS custcntno,
          var_complnt_complaint AS complaint,
          CASE 
            WHEN var_compltsts_name IS NULL THEN 'Pending' 
            ELSE var_compltsts_name 
          END AS status,
          var_complnttyp_type AS complainttype,
          var_complsubtype_subtupe AS complaintsubtype,
          dat_complnt_cmplregdate AS cmplregdate,
          dat_complnt_insdate AS insdate
        FROM aomcm_complaintmast_def
        INNER JOIN aomcm_complainttype_def 
          ON num_complnt_cmplttypeid = num_complnttyp_id 
          AND num_complaintmast_ulbid = num_complainttype_ulbid
        INNER JOIN aomcm_complaintsubtype_def 
          ON num_complnt_cmplsubtypid = num_complsubtype_id 
          AND num_complaintmast_ulbid = num_complaintsubtype_ulbid
        LEFT JOIN aomcm_complaintstatus_def 
          ON var_complnt_currentstatus = var_compltsts_statuscode
        WHERE (var_complnt_checkedstatus <> 'N' OR var_complnt_checkedstatus IS NULL)
        ${baseFilters}

        UNION

        -- Rejected Complaints
        SELECT 
          var_complnt_cmplno AS cmplno,
          num_complnt_custcntno AS custcntno,
          var_complnt_complaint AS complaint,
          'Rejected' AS status,
          var_complnttyp_type AS complainttype,
          var_complsubtype_subtupe AS complaintsubtype,
          dat_complnt_cmplregdate AS cmplregdate,
          dat_complnt_insdate AS insdate
        FROM aomcm_complaintmast_def
        INNER JOIN aomcm_complainttype_def 
          ON num_complnt_cmplttypeid = num_complnttyp_id 
          AND num_complaintmast_ulbid = num_complainttype_ulbid
        INNER JOIN aomcm_complaintsubtype_def 
          ON num_complnt_cmplsubtypid = num_complsubtype_id 
          AND num_complaintmast_ulbid = num_complaintsubtype_ulbid
        LEFT JOIN aomcm_complaintstatus_def 
          ON var_complnt_currentstatus = var_compltsts_statuscode
        WHERE var_complnt_checkedstatus <> 'Y'
        ${baseFilters}
      )
      WHERE ROWNUM <= 100
      ORDER BY insdate DESC
    `;

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    res.status(200).json({ success: true, data: result.rows });

  } catch (err) {
    console.error("Error fetching complaints:", err);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing DB connection:", closeErr);
      }
    }
  }
};

module.exports = getComplaintList;
