const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintReport(req, res) {
  const {
    fromDate,
    toDate,
    complaintType,
    complaintSubType,
    complaintStatus,
    complaintNumber,
    userId,
    userDepId,
    ulbId,
    dptConfig
  } = req.query;

  let connection;

  try {
    connection = await getConnection();

    let query = `
      SELECT cmpno, deptnm, source, authby, cmptype, cmpsubtype, custnm, custno, cmpdesc, cmpstatus, srvs,
             TO_CHAR(regdt, 'dd-MM-yyyy') AS regdt,
             TO_CHAR(regdt, 'HH24:MI:SS AM') AS complTime,
             address, COMPLPLACE
      FROM crm.view_rpt_complmst_details
      WHERE var_complnt_checkedstatus = 'Y'
        AND TRUNC(regdt) >= TO_DATE(:fromDate, 'dd-MM-yyyy')
        AND TRUNC(regdt) <= TO_DATE(:toDate, 'dd-MM-yyyy')
        AND (:complaintType IS NULL OR cmptype = :complaintType)
        AND (:complaintSubType IS NULL OR cmpsubtype = :complaintSubType)
        AND (:complaintStatus IS NULL OR cmpstatus = :complaintStatus)
        AND (:complaintNumber IS NULL OR cmpno = :complaintNumber)
        AND (:ulbId IS NULL OR ulbid = :ulbId)
    `;

    // Bind values
    const binds = {
      fromDate,
      toDate,
      complaintType: complaintType || null,
      complaintSubType: complaintSubType || null,
      complaintStatus: complaintStatus || null,
      complaintNumber: complaintNumber || null,
      ulbId: ulbId || null
    };

    // Apply conditional entrytype filter
    if (userId === 'helpdesk@mbmc.gov.in') {
      query += " AND entrytype = 'HLP'";
    } else if (userId === 'commissioner@mbmc.gov.in') {
      query += " AND entrytype = 'COM'";
    }

    // Department config (comma-separated depids assumed)
    if (dptConfig && dptConfig.trim() !== '') {
      query += ` AND depid IN (${dptConfig})`; // Make sure dptConfig is safe to embed (or use binding for each)
    }

    query += ' ORDER BY dat_complnt_insdate DESC';

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error('Error fetching complaint report:', err);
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

module.exports = getComplaintReport;
