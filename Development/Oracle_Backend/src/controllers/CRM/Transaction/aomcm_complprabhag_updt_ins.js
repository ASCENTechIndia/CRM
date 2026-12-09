// const oracledb = require("oracledb");
// const { getConnection } = require('../../../../src/config/database');

// const aomcm_complprabhag_updt_ins = async (req, res) => {
//   let connection;

//   try {
//     connection = await getConnection();

//     const {
//       in_UserId,
//       in_CmplNo,
//       in_remark,
//       in_PrabhagId
//     } = req.body;

//     const bindVars = {
//       in_UserId,
//       in_CmplNo,
//       in_remark,
//       in_PrabhagId,
//       out_errcode: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
//       out_ErrMsg: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 200 }
//     };

//     console.log("📤 Executing with bind variables:", bindVars);

//     const result = await connection.execute(
//       `BEGIN 
//         crm.aomcm_complprabhag_updt_ins(
//           :in_UserId,
//           :in_CmplNo,
//           :in_remark,
//           :in_PrabhagId,
//           :out_ErrorCode,
//           :out_ErrorCode
//         );
//       END;`,
//       bindVars,
//       { autoCommit: true }
//     );

//     res.json({
//       OUT_ERRORCODE: result.outBinds.out_errcode,
//       OUT_ERRORMSG: result.outBinds.out_ErrMsg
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

// module.exports = aomcm_complprabhag_updt_ins;

const oracledb = require("oracledb");
const { getConnection } = require('../../../../src/config/database');

const aomcm_complprabhag_updt_ins = async (req, res) => {
  let connection;

  try {
    connection = await getConnection();

    const {
      in_UserId,
      in_CmplNo,
      in_remark,
      in_PrabhagId
    } = req.body;

    const bindVars = {
      in_UserId,
      in_CmplNo,
      in_remark,
      in_PrabhagId,
      out_errcode: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
      out_ErrMsg: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 200 }
    };

    console.log("📤 Executing with bind variables:", bindVars);

    const result = await connection.execute(
      `BEGIN 
        crm.aomcm_complprabhag_updt_ins(
          :in_UserId,
          :in_CmplNo,
          :in_remark,
          :in_PrabhagId,
          :out_errcode,
          :out_ErrMsg
        );
      END;`,
      bindVars,
      { autoCommit: true }
    );

    res.json({
      OUT_ERRORCODE: result.outBinds.out_errcode,
      OUT_ERRORMSG: result.outBinds.out_ErrMsg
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

module.exports = aomcm_complprabhag_updt_ins;
