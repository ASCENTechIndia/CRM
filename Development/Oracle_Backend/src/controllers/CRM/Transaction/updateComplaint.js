const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function updateComplaint(req, res) {
  const { complaintNo, deptNo } = req.body;

  if (!complaintNo || !deptNo) {
    return res.status(400).json({ message: 'complaintNo and deptNo are required' });
  }

  let connection;

  try {
    connection = await getConnection();

    const query = `
      UPDATE crm.aomcm_complaintmast_def
      SET 
          num_complnt_deptid = :deptNo,
          dat_complnt_checkdate = NULL,
          var_complnt_checkedstatus = NULL,
          var_complnt_checkedby = NULL,
          var_complnt_currentstatus = 'PA'
      WHERE 
          var_complnt_cmplno = :complaintNo
    `;

    const result = await connection.execute(
      query,
      {
        deptNo,
        complaintNo
      },
      { autoCommit: true } // Automatically commit the transaction
    );

    // Check if the update was successful
    if (result.rowsAffected > 0) {
      return res.status(200).json({ message: 'Complaint updated successfully' });
    } else {
      return res.status(404).json({ message: 'Complaint not found' });
    }
  } catch (err) {
    console.error('Error updating complaint:', err);
    return res.status(500).json({ message: 'Internal server error', error: err.message });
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

module.exports = updateComplaint;
