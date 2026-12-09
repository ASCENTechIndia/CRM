const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getFilteredComplaints(req, res) {
  const {
    userDepId,
    complaintNo,
    fromDate,
    toDate,
    prabhagIds // expects a comma-separated string like: "1,2,3"
  } = req.query;

  let connection;

  try {
    connection = await getConnection();

    let query = `
      SELECT 
        a.num_complnt_id,
        a.var_complnt_cmplno,
        a.num_complnt_cmplid,
        a.num_complnt_deptid,
        a.num_complnt_authorizeusrid,
        a.num_complnt_cmplttypeid,
        a.num_complnt_cmplsubtypid,
        a.var_complnt_custname,
        a.num_complnt_custcntno,
        a.var_complnt_complaint,
        d.var_dept_name AS deptname,
        a.var_complnt_currentstatus,
        s.var_compltsts_name,
        a.dat_complnt_cmplregdate,
        a.num_complnt_cmplrefid,
        a.var_complnt_complaintentrytype,
        a.var_complnt_img_relative,
        a.var_complnt_img_absolute,
        a.var_complnt_location
      FROM crm.aomcm_complaintmast_def a
      LEFT JOIN crm.aomcm_complaintstatus_def s ON a.var_complnt_currentstatus = s.var_compltsts_statuscode
      INNER JOIN admins.aoma_department_def d ON a.num_complnt_deptid = d.num_dept_id
      WHERE a.var_complnt_checkedstatus = 'Y' 
        AND a.var_complnt_currentstatus <> 'CL'
    `;

    const binds = {};

    // Department Filter (if not 2)
    if (userDepId !== '2') {
      query += ` AND a.num_complnt_deptid = :userDepId `;
      binds.userDepId = userDepId;
    }

    // Complaint Number or Date Range Filter
    if (complaintNo && complaintNo.trim() !== '') {
      query += ` AND a.var_complnt_cmplno LIKE :complaintNo `;
      binds.complaintNo = `%${complaintNo}%`;
    } else {
      if (fromDate && toDate) {
        query += ` AND TRUNC(a.dat_complnt_cmplregdate) BETWEEN TO_DATE(:fromDate, 'YYYY-MM-DD') AND TO_DATE(:toDate, 'YYYY-MM-DD') `;
        binds.fromDate = fromDate;
        binds.toDate = toDate;
      }
    }

    // Prabhag ID filter (using IN clause)
    if (prabhagIds) {
      const prabhagList = prabhagIds.split(',').map((id, idx) => {
        const bindKey = `prabhag${idx}`;
        binds[bindKey] = id.trim();
        return `:${bindKey}`;
      });
      query += ` AND a.num_complnt_prabhagid IN (${prabhagList.join(',')}) `;
    }

    query += ` ORDER BY a.dat_complnt_insdate DESC`;

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching complaints:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  } finally {
    if (connection) await connection.close();
  }
}

module.exports = getFilteredComplaints;
