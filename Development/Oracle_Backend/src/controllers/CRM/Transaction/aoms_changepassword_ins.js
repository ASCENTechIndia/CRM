// const oracledb = require("oracledb");
// const { getConnection } = require('../../../../src/config/database');
// const encrypt = require("../../middleware/authMiddleware");


// const aoms_changepassword_ins = async (req, res) => {
//   let connection;

//   try {
//     connection = await getConnection();

//     const {
//       in_UserId,
//       in_ULBid,
//       in_OldPassword,
//       in_NewPassword,
//       in_encypPassword,
//       in_ipaddr,
//       in_source
//     } = req.body;

//     const bindVars = {
//       in_UserId,
//       in_ULBid,
//       in_OldPassword,
//       in_NewPassword,
//       in_encypPassword,
//       in_ipaddr,
//       in_source,
//       out_ErrorCode: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
//       out_ErrorMsg: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 200 }
//     };
//      in_encypPassword = encrypt.encryptPassword(in_NewPassword);

//     console.log("📤 Executing with bind variables:", bindVars);

//     const result = await connection.execute(
//       `BEGIN 
//         admins.aoms_changepassword_ins(
//            :in_UserId,
//            :in_ULBid,
//            :in_OldPassword,
//            :in_NewPassword,
//            :in_encypPassword,
//            :in_ipaddr,
//            :in_source,
//            :out_ErrorCode,
//            :out_ErrorMsg
//         );
//       END;`,
//       bindVars,
//       { autoCommit: true }
//     );

//     // Access the bind variables from the result and return them
//     res.json({
//       OUT_ERRORCODE: result.outBinds.out_ErrorCode,
//       OUT_ERRORMSG: result.outBinds.out_ErrorMsg
//     });

//   } catch (error) {
//     console.error("❌ Error executing stored procedure:", error);
//     res.status(500).json({
//       OUT_ERRORCODE: -110,
//       OUT_ERRORMSG: "Error processing application entry",
//       ERROR: error.message
//     });
//   } finally {
//     if (connection) {
//       try {
//         await connection.close();
//       } catch (closeErr) {
//         console.error("❌ Error closing Oracle connection:", closeErr);
//       }
//     }
//   }
// };

// module.exports = aoms_changepassword_ins;

const oracledb = require("oracledb");
const { getConnection } = require('../../../../src/config/database');
const encrypt = require("../../../middleware/authMiddleware");

const aoms_changepassword_ins = async (req, res) => {
  let connection;

  try {
    connection = await getConnection();

    let {
      in_UserId,
      in_ULBid,
      in_OldPassword,
      in_NewPassword,
      in_ipaddr,
      in_source
    } = req.body;
     in_OldPassword = encrypt.encryptPassword(in_OldPassword)
    const in_encypPassword = encrypt.encryptPassword(in_NewPassword);
    console.log(in_encypPassword)
    const bindVars = {
      in_UserId,
      in_ULBid,
      in_OldPassword,
      in_NewPassword,
      in_encypPassword,
      in_ipaddr,
      in_source,
      out_ErrorCode: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
      out_ErrorMsg: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 200 }
    };

    console.log("📤 Executing with bind variables:", bindVars);

    const result = await connection.execute(
      `BEGIN
         admins.aoms_changepassword_ins(
           :in_UserId,
           :in_ULBid,
           :in_OldPassword,
           :in_NewPassword,
           :in_encypPassword,
           :in_ipaddr,
           :in_source,
           :out_ErrorCode,
           :out_ErrorMsg
         );
       END;`,
      bindVars,
      { autoCommit: true }
    );

    res.json({
      OUT_ERRORCODE: result.outBinds.out_ErrorCode,
      OUT_ERRORMSG: result.outBinds.out_ErrorMsg
    });

  } catch (error) {
    console.error("❌ Error executing stored procedure:", error);
    res.status(500).json({
      OUT_ERRORCODE: -110,
      OUT_ERRORMSG: "Error processing application entry",
      ERROR: error.message
    });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("❌ Error closing Oracle connection:", closeErr);
      }
    }
  }
};

module.exports = aoms_changepassword_ins;
