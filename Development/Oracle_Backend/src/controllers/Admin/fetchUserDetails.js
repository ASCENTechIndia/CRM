const oracledb = require('oracledb');
const { getConnection } = require('../../config/database');
const encrypt = require("../../middleware/authMiddleware");


async function fetchUserDetails(req, res) {
  let connection;

  try {
    const { username, password } = req.body;  // Assuming username and password are sent in the body
    const password_final = encrypt.encryptPassword(password);
    
    // Encrypt the password using your encryption method

    const query = `
      SELECT 
        deptname, 
        var_user_username, 
        desigantion_name,
        deptid
      FROM 
        admins.aoma_user_def
      INNER JOIN 
        prop.vw_deptconfig 
        ON num_user_ulbid = ulbid 
        AND num_user_deptid = deptid
      INNER JOIN 
        prop.vw_desigantionconfig 
        ON num_user_ulbid = desig_ulbid 
        AND num_user_desgid = desigantion_id
      WHERE 
        num_user_userid = :username
        AND var_user_password1 = :password_final
    `;

    const binds = {
      username: username.trim(),
      password_final
    };

    connection = await getConnection();
    const result = await connection.execute(query, binds, { outFormat: oracledb.OUT_FORMAT_OBJECT });

    if (result.rows.length > 0) {
      res.status(200).json(result.rows[0]);
    } else {
      res.status(404).json({ message: 'User not found or incorrect password' });
    }
  } catch (err) {
    console.error('Error fetching user details:', err);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error('Error closing DB connection:', err);
      }
    }
  }
}

module.exports = fetchUserDetails;
