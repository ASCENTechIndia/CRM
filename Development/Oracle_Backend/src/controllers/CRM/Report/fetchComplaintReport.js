const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchComplaintReport(req, res) {
  let connection;

  try {
    const {
      fromDate,
      toDate,
      complaintType,
      complaintSubType,
      status,
      complaintNo,
      selectedDept,
      deptConfigList = [],
      prabhagIdList = [],
      orgId,
      source
    } = req.body;

     // ----- DEPT CLAUSE -----
    let deptClause = '';
    if (deptConfigList.length > 0) {
      const ids = deptConfigList.map(id => Number(id)).join(',');
      deptClause = `AND depid IN (${ids})`;
    }

    // ----- PRABHAG CLAUSE -----
    let prabhagClause = '';
    if (prabhagIdList.length > 0) {
      const ids = prabhagIdList.map(id => Number(id)).join(',');
      prabhagClause = `AND prabhagid IN (${ids})`;
    }

    let orgStatusClause = '';
    if (orgId === '870' || orgId === '1690') {
      orgStatusClause = `AND cmpstatus <> 'Close'`;
    }

    const query = `
      SELECT 
        cmpno,
        deptnm,
        depid,
        source,
        authby,
        cmptype,
        cmpsubtype,
        custnm,
        custno,
        prabhag_name,
        cmpdesc,
        cmpstatus,
        srvs,
        TO_CHAR(regdt, 'dd-MM-yyyy') AS regdt,
        TO_CHAR(regdt, 'HH24:MI:SS AM') AS complTime,
        address,
        TO_CHAR(attainDate, 'dd-MM-yyyy') AS attainDate,
        TO_CHAR(attainDate, 'HH24:MI:SS AM') AS attainTime,
        Complremark,
        assgnuser,
        userremark,
        remarkdatea,
        COMPLPLACE
      FROM crm.mview_rpt_complaint_details
      WHERE var_complnt_checkedstatus = 'Y'

      AND TRUNC(regdt) BETWEEN 
          TO_DATE(:fromDate, 'dd-MM-yyyy') 
          AND TO_DATE(:toDate, 'dd-MM-yyyy')

      AND (:complaintType IS NULL OR cmptype = :complaintType)
      AND (:complaintSubType IS NULL OR cmpsubtype = :complaintSubType)
    AND (:status IS NULL OR cmpstatus = :status)
      AND (:complaintNo IS NULL OR cmpno = :complaintNo)
      AND (:selectedDept IS NULL OR depid = :selectedDept)

      AND (:source IS NULL OR source = :source)

      ${deptClause}
      ${prabhagClause}
      ${orgStatusClause}

      AND ulbid = :orgId

      ORDER BY dat_complnt_insdate DESC
    `;

    const binds = {
      fromDate,
      toDate,
      complaintType: complaintType || null,
      complaintSubType: complaintSubType || null,
      status: status || null,
      complaintNo: complaintNo || null,
      selectedDept: selectedDept || null,
      source: source || null,
      orgId
    };

    connection = await getConnection();

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json({
      success: true,
      data: result.rows
    });

  } catch (err) {
    console.error('Error fetching complaint report:', err);
    res.status(500).json({
      message: 'Internal Server Error',
      error: err.message
    });

  } finally {
    if (connection) {
      await connection.close();
    }
  }
}


module.exports = fetchComplaintReport;