// const oracledb = require("oracledb");
// const { getConnection } = require('../../../../src/config/database');

// const aomcm_complaintauth_ins = async (req, res) => {
//   let connection;

//   try {
//     connection = await getConnection();

//     const {
//       in_UserId,           
//     in_CmplNo,           
//     in_deptid,            
//     in_cmpltypid,         
//     in_cmplsubtypid,      
//     in_Status,           
//     in_remark,            
//     in_cmplntdesc,        
//     in_Corpid,           
//     in_ipaddr,           
//     in_source,            
//     } = req.body;

//     const bindVars = {
//       in_UserId,           
//     in_CmplNo,           
//     in_deptid,            
//     in_cmpltypid,         
//     in_cmplsubtypid,      
//     in_Status,           
//     in_remark,            
//     in_cmplntdesc,        
//     in_Corpid,           
//     in_ipaddr,           
//     in_source,  
//       out_errcode: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
//       out_ErrMsg: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 200 },
//     };
//     console.log(bindVars)
//     const result = await connection.execute(
//       `BEGIN 
//         crm.aomcm_complaintauth_ins(
//          :in_UserId,           
//     :in_CmplNo,           
//     :in_deptid,            
//     :in_cmpltypid,         
//     :in_cmplsubtypid,      
//     :in_Status,           
//     :in_remark,            
//     :in_cmplntdesc,        
//     :in_Corpid,           
//     :in_ipaddr,           
//     :in_source,  
//           :out_ErrorCode,
//           :out_ErrorMsg,
        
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

// module.exports = aomcm_complaintauth_ins;

const oracledb = require("oracledb");
const { getConnection } = require('../../../../src/config/database');

const aomcm_complaintauth_ins = async (req, res) => {
  let connection;

  try {
    connection = await getConnection();

    const {
      in_UserId,           
      in_CmplNo,           
      in_deptid,            
      in_cmpltypid,         
      in_cmplsubtypid,      
      in_Status,           
      in_remark,            
      in_cmplntdesc,        
      in_Corpid,           
      in_ipaddr,           
      in_source
    } = req.body;

    const bindVars = {
      in_UserId,
      in_CmplNo,
      in_deptid,
      in_cmpltypid,
      in_cmplsubtypid,
      in_Status,
      in_remark,
      in_cmplntdesc,
      in_Corpid,
      in_ipaddr,
      in_source,
      out_ErrorCode: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
      out_ErrorMsg: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 200 }
    };

    const result = await connection.execute(
      `BEGIN 
         crm.aomcm_complaintauth_ins(
           :in_UserId,
           :in_CmplNo,
           :in_deptid,
           :in_cmpltypid,
           :in_cmplsubtypid,
           :in_Status,
           :in_remark,
           :in_cmplntdesc,
           :in_Corpid,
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
      OUT_ERRORMSG: "Error processing complaint authorization",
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

module.exports = aomcm_complaintauth_ins;
