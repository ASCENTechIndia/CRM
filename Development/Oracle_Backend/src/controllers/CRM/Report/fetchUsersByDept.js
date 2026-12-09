const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function fetchUsersByDept(req, res) {
  const { ulbId, deptIds } = req.query;

  if (!ulbId || !deptIds) {
    return res.status(400).json({ message: "Missing 'ulbId' or 'deptIds'" });
  }

  let connection;

  try {
    connection = await getConnection();

    // Convert comma-separated deptIds into array of integers
    const deptIdArray = deptIds.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));

    if (deptIdArray.length === 0) {
      return res.status(400).json({ message: "Invalid 'deptIds' provided" });
    }

    const query = `
      SELECT 
        var_user_username, 
        num_user_userid 
      FROM 
        admins.aoma_user_def 
      WHERE 
        num_user_ulbid = :ulbId 
        AND num_user_deptid IN (${deptIdArray.map((_, i) => `:dept${i}`).join(', ')})
      ORDER BY 
        var_user_username
    `;

    const binds = {
      ulbId,
      ...deptIdArray.reduce((acc, val, i) => {
        acc[`dept${i}`] = val;
        return acc;
      }, {})
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);
  } catch (err) {
    console.error("Error fetching users:", err);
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

async function fetchUsersByulb(req, res) {
  const { ulbId } = req.query;

 

  let connection;

  try {
    connection = await getConnection();

    
  

    const query = `
      SELECT 
        var_user_username, 
        num_user_userid 
      FROM 
        admins.aoma_user_def 
      WHERE 
        num_user_ulbid = :ulbId 
      ORDER BY 
        var_user_username
    `;

    const binds = {
      ulbId
    };

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);
  } catch (err) {
    console.error("Error fetching users:", err);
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


module.exports = { fetchUsersByDept, fetchUsersByulb };
