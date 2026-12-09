// const oracledb = require('oracledb');
// const { getConnection } = require('../../../config/database');

// async function getRejectedComplaints(req, res) {
//   const { fromDate, toDate, cmpno, depid, ulbid, prabhagid } = req.query; // Extract dynamic parameters from query

//   let connection;

//   try {
//     connection = await getConnection();

//     // Base query
//     let query = `
//       SELECT 
//         cmpno,
//         deptnm,
//         depid,
//         source,
//         authby,
//         cmptype,
//         CASE 
//           WHEN TRIM(cmpsubtype) = 'General' THEN deptnm 
//           ELSE cmpsubtype 
//         END cmpsubtype,
//         custnm, 
//         custno, 
//         cmpdesc, 
//         cmpstatus, 
//         srvs, 
//         regdt, 
//         assgnuser, 
//         userremark,
//         remarkdatea, 
//         checkdate, 
//         checkedstatus, 
//         checrejectreason
//       FROM 
//         crm.view_rejectcomplaint
//       WHERE 
//         var_complnt_checkedstatus = 'N'
//     `;

//     // Dynamically add conditions for ulbid if provided
//     if (ulbid) {
//       const ulbidArray = ulbid.split(','); // Split into an array
//       query += ` AND ulbid IN (${ulbidArray.map((_, i) => `:ulbid${i}`).join(', ')})`; // Dynamic placeholders for each value
//     }

//     // Dynamically add conditions for prabhagid if provided
//     if (prabhagid) {
//       const prabhagidArray = prabhagid.split(','); // Split into an array
//       query += ` AND prabhagid IN (${prabhagidArray.map((_, i) => `:prabhagid${i}`).join(', ')})`; // Dynamic placeholders for each value
//     }

//     // Dynamically add conditions for depid if provided
//     if (depid) {
//       const depidArray = depid.split(','); // Split into an array
//       query += ` AND depid IN (${depidArray.map((_, i) => `:depid${i}`).join(', ')})`; // Dynamic placeholders for each value
//     } else {
//       query += ` AND depid IN (7, 24, 27, 404)`;
//     }

//     // Adding date range condition if provided
//     if (fromDate && toDate) {
//       query += ` 
//         AND TRUNC(checkdate) >= TO_DATE(:fromDate, 'dd-MM-yyyy') 
//         AND TRUNC(regdt) <= TO_DATE(:toDate, 'dd-MM-yyyy')
//       `;
//     }

//     // Adding complaint number condition if provided
//     if (cmpno) {
//       query += ` AND cmpno = :cmpno`;
//     }

//     query += ` ORDER BY dat_complnt_insdate DESC`;

//     // Prepare the parameters for dynamic binding
//     const bindParams = {
//       fromDate,
//       toDate,
//       cmpno,
//     };

//     // Add dynamic parameters for `ulbid`, `prabhagid`, and `depid`
//     if (ulbid) {
//       ulbid.split(',').forEach((id, index) => {
//         bindParams[`ulbid${index}`] = id;
//       });
//     }

//     if (prabhagid) {
//       prabhagid.split(',').forEach((id, index) => {
//         bindParams[`prabhagid${index}`] = id;
//       });
//     }

//     if (depid) {
//       depid.split(',').forEach((id, index) => {
//         bindParams[`depid${index}`] = id;
//       });
//     }

//     // Execute the query with parameters
//     const result = await connection.execute(
//       query,
//       bindParams,
//       { outFormat: oracledb.OUT_FORMAT_OBJECT }
//     );

//     res.status(200).json(result.rows || []); // Return list of complaints or an empty array
//   } catch (err) {
//     console.error('Error fetching rejected complaints:', err);
//     res.status(500).json({ message: 'Internal Server Error', error: err.message });
//   } finally {
//     if (connection) {
//       try {
//         await connection.close();
//       } catch (closeErr) {
//         console.error('Error closing connection:', closeErr);
//       }
//     }
//   }
// }

// module.exports = getRejectedComplaints;
const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function bindGridRejectedComplaints(req, res) {
  let connection;

  try {
    connection = await getConnection();

    const {
      txtFromDate,
      txtToDate,
      txtCompNo,
      ddlPrabhag,
      ulbId,
      dptConfig,
      prabhagIds: prabhagIdsFromQuery
    } = req.query;

    // Determine prabhagIds (optional logic)
    let prabhagIds = prabhagIdsFromQuery;
    if (ddlPrabhag === '-1' && !prabhagIds) {
      // Fallback value if needed
      prabhagIds = '1,2,3';
    } else if (!prabhagIds && ddlPrabhag && ddlPrabhag !== '-1') {
      prabhagIds = ddlPrabhag;
    }

    let query = `
      SELECT cmpno, deptnm, depid, source, authby, cmptype,
             CASE WHEN TRIM(cmpsubtype) = 'General' THEN deptnm ELSE cmpsubtype END cmpsubtype,
             custnm, custno, cmpdesc, cmpstatus, srvs, regdt, assgnuser, userremark,
             remarkdatea, checkdate, checkedstatus, checrejectreason
      FROM view_rejectcomplaint
      WHERE var_complnt_checkedstatus = 'N'
    `;

    const bindParams = {};

    // Date range
    if (txtFromDate && txtToDate) {
      query += `
        AND TRUNC(checkdate) >= TO_DATE(:fromDate, 'dd-MM-yyyy')
        AND TRUNC(regdt) <= TO_DATE(:toDate, 'dd-MM-yyyy')
      `;
      bindParams.fromDate = txtFromDate;
      bindParams.toDate = txtToDate;
    }

    // Complaint number
    if (txtCompNo) {
      query += ` AND cmpno = :cmpno`;
      bindParams.cmpno = txtCompNo;
    }

    // Prabhag filter
    if (prabhagIds) {
      const ids = prabhagIds.split(',').map(id => id.trim()).filter(id => id);
      if (ids.length > 0) {
        query += ` AND prabhagid IN (${ids.map((_, i) => `:prabhag${i}`).join(',')})`;
        ids.forEach((val, i) => bindParams[`prabhag${i}`] = val);
      }
    }

    // ULB filter
    if (ulbId) {
      query += ` AND ulbid = :ulbid`;
      bindParams.ulbid = ulbId;
    }

    // Department filter
    if (dptConfig) {
      const depIds = dptConfig.split(',').map(id => id.trim()).filter(id => id);
      if (depIds.length > 0) {
        query += ` AND depid IN (${depIds.map((_, i) => `:depid${i}`).join(',')})`;
        depIds.forEach((val, i) => bindParams[`depid${i}`] = val);
      }
    }

    // Order by recent complaints
    query += ` ORDER BY dat_complnt_insdate DESC`;

    const result = await connection.execute(query, bindParams, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    res.status(200).json({
      data: result.rows || [],
      exportVisible: (result.rows || []).length > 0,
      pdfVisible: (result.rows || []).length > 0,
      message: (result.rows || []).length > 0 ? null : 'No records found.'
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Internal Server Error', detail: error.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error('Error closing connection:', err);
      }
    }
  }
}

module.exports = bindGridRejectedComplaints;
