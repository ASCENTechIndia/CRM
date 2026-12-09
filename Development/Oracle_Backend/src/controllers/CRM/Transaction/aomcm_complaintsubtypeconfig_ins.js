// const oracledb = require("oracledb");
// const { getConnection } = require('../../../../src/config/database');

// const aomcm_complaintsubtypeconfig_ins = async (req, res) => {
//   let connection;

//   try {
//     connection = await getConnection();

//     const {
//         In_UserId,           
//         In_OrgId,           
//         in_complnsubtypetstr,            
//         in_mode,         
//         in_ipaddress,      
//         in_source                   
//     } = req.body;

//     const bindVars = {
//         In_UserId,           
//         In_OrgId,           
//         in_complnsubtypetstr,            
//         in_mode,         
//         in_ipaddress,      
//         in_source, 
//       out_errcode: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
//       out_ErrMsg: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 200 }
//     };
//     console.log(bindVars)
//     const result = await connection.execute(
//       `BEGIN 
//         crm.aomcm_complaintmasternew_ins(
//          :In_UserId,           
//         :In_OrgId,           
//         :in_complnsubtypetstr,            
//         :in_mode,         
//         :in_ipaddress,      
//         :in_source, 
//           :out_errcode,
//           :out_ErrMsg
        
//         );
//       END;`,
//       bindVars,
//       { autoCommit: true }
//     );

//     res.json({
//       OUT_ERRORCODE: result.outBinds.out_errcode,
//       OUT_ERRORMSG: result.outBinds.out_ErrMsg,
      
//     });

//   } catch (error) {
//     console.error("❌ Error executing stored procedure:", error);
//     res.status(500).json({
//       OUT_ERRORCODE: -110,
//       OUT_ERRORMSG: "Error processing application entry",
      
//       ERROR: error.message,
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

// module.exports = aomcm_complaintsubtypeconfig_ins;

const oracledb = require("oracledb");
const { getConnection } = require('../../../../src/config/database');

const aomcm_complaintsubtypeconfig_ins = async (req, res) => {
  let connection;

  try {
    connection = await getConnection();

    const {
      In_UserId,
      In_OrgId,
      in_complnsubtypetstr,
      in_mode,
      in_ipaddress,
      in_source
    } = req.body;

    const bindVars = {
      In_UserId,
      In_OrgId,
      in_complnsubtypetstr,
      in_mode,
      in_ipaddress,
      in_source,
      out_errcode: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
      out_ErrMsg: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 200 }
    };

    console.log("📤 Executing with bind variables:", bindVars);

    const result = await connection.execute(
      `BEGIN 
        crm.aomcm_complaintsubtypeconfig_ins(
          :In_UserId,           
          :In_OrgId,           
          :in_complnsubtypetstr,            
          :in_mode,         
          :in_ipaddress,      
          :in_source, 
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

module.exports = aomcm_complaintsubtypeconfig_ins;
