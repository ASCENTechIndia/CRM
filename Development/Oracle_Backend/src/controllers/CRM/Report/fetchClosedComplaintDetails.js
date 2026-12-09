const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchClosedComplaintDetails(req, res) {
  const {
    fromDate,
    toDate,
    userDepId,
    ulbId,
    prabhagIds,
    dptConfig
  } = req.query; // or req.query, depending on frontend method

//   if (!fromDate || !toDate || !ulbId || !prabhagIds) {
//     return res.status(400).json({ message: "Missing required parameters" });
//   }

  let connection;

  try {
    connection = await getConnection();

    let query = `
      SELECT 
          cmpno, deptnm, depid, source, authby, cmptype, cmpsubtype, 
          custnm, custno, cmpdesc, cmpstatus, srvs,
          regdt AS CompDate,
          TO_CHAR(regdt, 'dd-MM-yyyy') AS regdt,
          assgnuser, userremark, remarkdatea,
          COMP_CLOSEDATE, prabhag_name
      FROM 
          crm.mview_rpt_complaint_details
      WHERE 
          var_complnt_checkedstatus = 'Y'
          AND CMPSTATUS = 'Close'
          AND TRUNC(regdt) BETWEEN TO_DATE(:fromDate, 'dd-MM-yyyy') AND TO_DATE(:toDate, 'dd-MM-yyyy')
          AND ULBID = :ulbId
    `;

    const binds = {
      fromDate,
      toDate,
      ulbId
    };

    // Apply department filter unless userDepId is 27 (admin)
    if (userDepId && userDepId !== '27') {
      query += ` AND depid = :userDepId`;
      binds.userDepId = parseInt(userDepId);
    }

    // Prabhag filter (only if prabhagIds is provided and not empty)
if (typeof prabhagIds === 'string' && prabhagIds.trim() !== '') {
    const prabhagArray = prabhagIds.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
    if (prabhagArray.length > 0) {
      const prabhagBinds = prabhagArray.map((_, i) => `:prabhag${i}`);
      query += ` AND prabhagid IN (${prabhagBinds.join(', ')})`;
      prabhagArray.forEach((id, i) => binds[`prabhag${i}`] = id);
    }
  }
  
  // Department config filter (only if dptConfig is provided and not empty)
  if (typeof dptConfig === 'string' && dptConfig.trim() !== '') {
    const dptArray = dptConfig.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
    if (dptArray.length > 0) {
      const dptBinds = dptArray.map((_, i) => `:dpt${i}`);
      query += ` AND depid IN (${dptBinds.join(', ')})`;
      dptArray.forEach((id, i) => binds[`dpt${i}`] = id);
    }
  }
  

    query += ` ORDER BY dat_complnt_insdate DESC`;

    const result = await connection.execute(query, binds, {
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
      } catch (closeErr) {
        console.error("Error closing DB connection:", closeErr);
      }
    }
  }
}

module.exports = fetchClosedComplaintDetails;
