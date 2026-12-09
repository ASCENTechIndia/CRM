// const oracledb = require('oracledb');
// const { getConnection } = require('../../../config/database');

// async function getUsersByDeptAndDesig(req, res) {
//   const { orgId, deptId, desigId, deptConfig } = req.query; 
//   let connection;

//   try {
//     connection = await getConnection();

//     let query = `
//       SELECT 
//           var_user_username,
//           num_user_userid
//       FROM 
//           admins.aoma_user_def
//       INNER JOIN 
//           crm.aomcm_deptuser_ass 
//           ON num_user_userid = var_deptuser_userid
//       WHERE 
//           num_user_ulbid = :orgId
//           AND num_deptuser_deptid = :deptId
//           AND num_deptuser_designid = :desigId
//     `;

//     const binds = {
//       orgId: orgId,
//       deptId: deptId,
//       desigId: desigId
//     };

//     // Optional department config filter
//     if (deptConfig) {
//       const deptIds = deptConfig.split(',').map(id => parseInt(id.trim()));
//       const bindNames = deptIds.map((_, i) => `:dept${i}`).join(', ');
//       query += ` AND num_deptuser_deptid IN (${bindNames})`;

//       deptIds.forEach((id, i) => {
//         binds[`dept${i}`] = id;
//       });
//     }

//     query += ` ORDER BY var_user_username`;

//     const result = await connection.execute(query, binds, {
//       outFormat: oracledb.OUT_FORMAT_OBJECT,
//     });

//     res.status(200).json(result.rows);
//   } catch (err) {
//     console.error('Error fetching user list:', err);
//     res.status(500).json({ message: 'Internal Server Error', error: err.message });
//   } finally {
//     if (connection) {
//       try {
//         await connection.close();
//       } catch (closeErr) {
//         console.error('Error closing DB connection:', closeErr);
//       }
//     }
//   }
// }

// module.exports = getUsersByDeptAndDesig;
const oracledb = require("oracledb");
const { getConnection } = require("../../../config/database");

async function getUsersByDesigAndDept(req, res) {
  const { orgId, deptId, desigId, dptConfig } = req.body;

  if (!orgId || !desigId) {
    return res.status(400).json({
      message: "Missing required parameters: orgId and desigId",
    });
  }

  let connection;

  try {
    connection = await getConnection();

    let query = `
      SELECT 
        var_user_username, 
        num_user_userid 
      FROM 
        admins.aoma_user_def 
      WHERE 
        num_user_ulbid = :orgId
        AND num_user_desgid = :desigId
    `;

    const binds = {
      orgId,
      desigId,
    };

    if (dptConfig && dptConfig.trim() !== "") {
      const deptIds = dptConfig
        .split(",")
        .map((id) => parseInt(id.trim(), 10))
        .filter(Boolean);

      const deptPlaceholders = deptIds.map((_, i) => `:dept${i}`);
      query += ` AND num_user_deptid IN (${deptPlaceholders.join(", ")})`;

      deptIds.forEach((val, i) => {
        binds[`dept${i}`] = val;
      });
    } else if (deptId) {
      query += ` AND num_user_deptid = :deptId`;
      binds.deptId = parseInt(deptId, 10);
    }

    const result = await connection.execute(query, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    res.status(200).json(result.rows);
  } catch (err) {
    console.error("Error fetching users:", err);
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

module.exports = getUsersByDesigAndDept;
