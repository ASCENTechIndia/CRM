const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchComplaintDetails(req, res) {
  const {
    fromDate,
    toDate,
    citizenName,
    email,
    contactNumber,
    complaintSubtypeId,
    complaintTypeId,
    status,
    complaintNumber,
    departmentId,
    prabhagIds,
    ulbId,
    departmentConfigIds,
    startTime,
    endTime
  } = req.query;

  let connection;

  try {
    connection = await getConnection();

    let baseQuery = `
      SELECT 
          cmpno, deptnm, depid, source, authby, cmptype,
          CASE WHEN TRIM(cmpsubtype) = 'General' THEN deptnm ELSE cmpsubtype END AS cmpsubtype,
          custnm, custno, cmpdesc, cmpstatus, srvs, regdt,
          assgnuser, userremark, remarkdatea
      FROM crm.mview_rpt_complaint_details
      WHERE 1 = 1
    `;

    const binds = {};
    const conditions = [];

    // Date range
    if (fromDate) {
      conditions.push("TRUNC(regdt) >= TO_DATE(:fromDate, 'dd-MM-yyyy')");
      binds.fromDate = fromDate;
    }

    if (toDate) {
      conditions.push("TRUNC(regdt) <= TO_DATE(:toDate, 'dd-MM-yyyy')");
      binds.toDate = toDate;
    }

    if (citizenName) {
      conditions.push("UPPER(TRIM(custnm)) LIKE '%' || UPPER(:citizenName) || '%'");
      binds.citizenName = citizenName;
    }

    if (email) {
      conditions.push("LOWER(TRIM(email)) = :email");
      binds.email = email;
    }

    if (contactNumber) {
      conditions.push("custno = :contactNumber");
      binds.contactNumber = contactNumber;
    }

    if (complaintSubtypeId) {
      conditions.push("cmplsubtypid = :complaintSubtypeId");
      binds.complaintSubtypeId = complaintSubtypeId;
    }

    if (complaintTypeId) {
      conditions.push("cmplttypeid = :complaintTypeId");
      binds.complaintTypeId = complaintTypeId;
    }

    if (status) {
      conditions.push("cmpstatus = :status");
      binds.status = status;
    }

    if (complaintNumber) {
      conditions.push("cmpno = :complaintNumber");
      binds.complaintNumber = complaintNumber;
    }

    if (departmentId) {
      conditions.push("depid = :departmentId");
      binds.departmentId = departmentId;
    }

    if (startTime) {
      conditions.push("TO_CHAR(regdt, 'HH24:MI') >= :startTime");
      binds.startTime = startTime;
    }

    if (endTime) {
      conditions.push("TO_CHAR(regdt, 'HH24:MI') <= :endTime");
      binds.endTime = endTime;
    }

    if (ulbId) {
      conditions.push("ulbid = :ulbId");
      binds.ulbId = ulbId;
    }

    if (prabhagIds) {
      const ids = prabhagIds.split(',').map((id, index) => {
        const key = `prabhag${index}`;
        binds[key] = id;
        return `:${key}`;
      });
      conditions.push(`prabhagid IN (${ids.join(', ')})`);
    }

    if (departmentConfigIds) {
      const ids = departmentConfigIds.split(',').map((id, index) => {
        const key = `deptCfg${index}`;
        binds[key] = id;
        return `:${key}`;
      });
      conditions.push(`depid IN (${ids.join(', ')})`);
    }

    // Combine all dynamic conditions
    if (conditions.length > 0) {
      baseQuery += ` AND ` + conditions.join(' AND ');
    }

    baseQuery += ` ORDER BY dat_complnt_insdate DESC`;

    const result = await connection.execute(baseQuery, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching complaint details:", err);
    res.status(500).json({ message: "Internal Server Error", error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Error closing DB connection:", err);
      }
    }
  }
}

module.exports = fetchComplaintDetails;
