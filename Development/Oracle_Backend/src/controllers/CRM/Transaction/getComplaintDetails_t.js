const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintDetails(req, res) {
  const cmpno = req.query.cmpno; // Extract the cmpno from query parameters

  if (!cmpno) {
    return res.status(400).json({ message: 'Complaint number (cmpno) is missing in query parameters' });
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
        prabhag_name,
        cmpdesc,
        cmpstatus,
        srvs,
        TO_CHAR(regdt, 'dd-MM-yyyy') regdt,
        TO_CHAR(regdt, 'HH24:MI:SS AM') complTime,
        address,
        TO_CHAR(attainDate, 'dd-MM-yyyy') attainDate,
        TO_CHAR(attainDate, 'HH24:MI:SS AM') attainTime,
        Complremark,
        assgnuser,
        userremark,
        remarkdatea,
        COMPLPLACE
      FROM 
        crm.mview_rpt_complaint_details
      WHERE 
        var_complnt_checkedstatus = 'Y' 
        AND maincmplno = :cmpno
    `;

    const result = await connection.execute(
      query,
      { cmpno }, // Pass cmpno as parameter
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.status(200).json(result.rows[0] || {}); // Return single complaint or empty object
  } catch (err) {
    console.error('Error fetching complaint details:', err);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error('Error closing connection:', closeErr);
      }
    }
  }
}

module.exports = getComplaintDetails;
