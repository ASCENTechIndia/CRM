const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

// async function getServiceStatuses(req, res) {
//   const { ulbId } = req.query; // Assuming ulbId is passed as a query parameter
//   let connection;

//   try {
//     connection = await getConnection();

//     const query = `
//       SELECT var_servicsts_name, var_servicsts_code
//       FROM crm.aomcm_servicestatus_def
//       WHERE num_servicsts_id IN (2, 3, 4)
//     `;

//     const result = await connection.execute(query, [], {
//       outFormat: oracledb.OUT_FORMAT_OBJECT
//     });

//     res.status(200).json(result.rows);

//   } catch (err) {
//     console.error("Error fetching service statuses:", err);
//     res.status(500).json({ message: "Internal Server Error", error: err.message });
//   } finally {
//     if (connection) {
//       try {
//         await connection.close();
//       } catch (closeErr) {
//         console.error("Error closing DB connection:", closeErr);
//       }
//     }
//   }
// }
async function getServiceStatuses(req, res) {
  const { ulbId } = req.query;
  let connection;

  try {
    connection = await getConnection();

    // ✅ Decide status IDs based on ulbId
    const statusIds =
      Number(ulbId) === 770 || Number(ulbId) === 1630
        ? [2, 3, 4]
        : [2, 3];

    // ✅ Create bind placeholders
    const placeholders = statusIds.map((_, i) => `:id${i}`).join(",");

    const query = `
      SELECT var_servicsts_name, var_servicsts_code
      FROM crm.aomcm_servicestatus_def
      WHERE num_servicsts_id IN (${placeholders})
    `;

    // ✅ Bind params
    const bindParams = {};
    statusIds.forEach((id, i) => {
      bindParams[`id${i}`] = id;
    });

    const result = await connection.execute(query, bindParams, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("Error fetching service statuses:", err);
    res.status(500).json({
      message: "Internal Server Error",
      error: err.message
    });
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

module.exports = getServiceStatuses;
