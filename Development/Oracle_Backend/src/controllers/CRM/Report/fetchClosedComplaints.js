const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchClosedComplaints(req, res) {
  const { fromDate, toDate, deptId, ulbId, prabhagIds, deptConfigIds } = req.query;

  // Basic validation
  if (!fromDate || !toDate || !deptId || !ulbId || !prabhagIds || !deptConfigIds) {
    return res.status(400).json({ message: "Missing required query parameters." });
  }

  const prabhagIdList = prabhagIds.split(',').map(id => Number(id.trim())).filter(id => !isNaN(id));
  const deptConfigIdList = deptConfigIds.split(',').map(id => Number(id.trim())).filter(id => !isNaN(id));

  if (prabhagIdList.length === 0 || deptConfigIdList.length === 0) {
    return res.status(400).json({ message: "Invalid PrabhagIds or DeptConfigIds provided." });
  }

  let connection;

  try {
    connection = await getConnection();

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
          cmpdesc,
          cmpstatus,
          srvs,
          regdt AS CompDate,
          TO_CHAR(regdt, 'dd-MM-yyyy') AS regdt,
          assgnuser,
          userremark,
          remarkdatea,
          COMP_CLOSEDATE,
          prabhag_name
      FROM 
          crm.mview_rpt_complaint_details
      WHERE 
          var_complnt_checkedstatus = 'Y'
          AND CMPSTATUS = 'Close'
          AND TRUNC(regdt) >= TO_DATE(:FromDate, 'dd-MM-yyyy')
          AND TRUNC(regdt) <= TO_DATE(:ToDate, 'dd-MM-yyyy')
          AND depid = :DeptId
          AND ULBID = :ULBID
          AND prabhagid IN (${prabhagIdList.map((_, i) => `:prabhag${i}`).join(', ')})
          AND depid IN (${deptConfigIdList.map((_, i) => `:deptConfig${i}`).join(', ')})
    `;

    const binds = {
      FromDate: fromDate,
      ToDate: toDate,
      DeptId: Number(deptId),
      ULBID: Number(ulbId),
      ...prabhagIdList.reduce((acc, id, i) => {
        acc[`prabhag${i}`] = id;
        return acc;
      }, {}),
      ...deptConfigIdList.reduce((acc, id, i) => {
        acc[`deptConfig${i}`] = id;
        return acc;
      }, {})
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching closed complaints:", err);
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

module.exports = fetchClosedComplaints;
