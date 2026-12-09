const oracledb = require("oracledb");
const { getConnection } = require('../../../../src/config/database');

const aomcm_complaintsub_ins = async (req, res) => {
  let connection;

  try {
    connection = await getConnection();

    const {
     in_UserId,          
     in_Mode,  
     in_CmplCmpltTypeID,
     in_CmplSubTypID,
     in_CmplSubTyp,
     in_CmplSubTypMar,
     in_flag,    
     in_level1,  
     in_level2,  
     in_level3,  
     In_orgid,      
     in_ipaddr,     
     in_source                         
    } = req.body;

    // Basic validation (you can expand based on business rules)
    // if (!IN_userid || !IN_ModeID || !IN_name || !IN_mobileno || !IN_address) {
    //   return res.status(400).json({
    //     OUT_ERRORCODE: -120,
    //     OUT_ERRORMSG: "Missing required parameters",
    //   });
    // }    

    const bindVars = {
        in_UserId,          
     in_Mode,  
     in_CmplCmpltTypeID,
     in_CmplSubTypID,
     in_CmplSubTyp,
     in_CmplSubTypMar,
     in_flag,    
     in_level1,  
     in_level2,  
     in_level3,  
     In_orgid,      
     in_ipaddr,     
     in_source,            
      out_errcode: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
      out_ErrMsg: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 200 },
    };

    const result = await connection.execute(
      `BEGIN 
         crm.aomcm_complaintsub_ins(
            :in_UserId,          
     :in_Mode,  
     :in_CmplCmpltTypeID,
     :in_CmplSubTypID,
     :in_CmplSubTyp,
     :in_CmplSubTypMar,
     :in_flag,    
     :in_level1,  
     :in_level2,  
     :in_level3,  
     :In_orgid,      
     :in_ipaddr,     
     :in_source,     
           :out_errcode, :out_ErrMsg
         );
       END;`,
      bindVars,
      { autoCommit: true }
    );

    res.json({
      OUT_ERRORCODE: result.outBinds.out_errcode,
      OUT_ERRORMSG: result.outBinds.out_ErrMsg,
    });

  } catch (error) {
    console.error("❌ Error executing stored procedure:", error);
    res.status(500).json({
      OUT_ERRORCODE: -110,
      OUT_ERRORMSG: "Error processing application entry",
      ERROR: error.message,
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

module.exports = aomcm_complaintsub_ins;
