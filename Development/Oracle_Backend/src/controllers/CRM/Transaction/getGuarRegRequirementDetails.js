const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getGuarRegRequirementDetails(req, res) {
  const ComplaintNo = req.query.complaintNo; // or req.body.complaintNo
  const OrgId = req.query.OrgId;            // assuming session is set up with express-session

  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT
        var_guarregrequirement_appno,
        num_zone_id,
        num_ward_id,
        num_dept_id,
        var_ward_name,
        var_zone_name,
        var_dept_engname,
        var_guarregrequirement_workname,
        var_guarregrequirement_worktype,
        var_guarregrequirement_status,
        date_guarregrequirement_compdate
      FROM crm.aomcm_GuarRegRequirement_mas
      INNER JOIN prop.aoms_ward_mas
        ON num_guarregrequirement_wardid = num_ward_id
        AND num_guarregrequirement_ulbid = num_ward_ulbid
      INNER JOIN prop.aoms_zone_mas
        ON num_guarregrequirement_zoneid = num_zone_id
      INNER JOIN admins.aoms_dept_mas
        ON num_guarregrequirement_dptid = num_dept_id
      WHERE var_guarregrequirement_appno = :ComplaintNo
        AND num_guarregrequirement_ulbid = :OrgId
    `;

    const binds = {
      ComplaintNo,
      OrgId
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error('Error fetching Guarantee Requirement details:', err);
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

module.exports = getGuarRegRequirementDetails;
