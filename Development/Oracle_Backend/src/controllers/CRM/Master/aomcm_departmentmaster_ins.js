const oracledb = require("oracledb");
const { getConnection } = require('../../../../src/config/database');

const aomcm_departmentmaster_ins = async (req, res) => {
  let connection;

  try {
    connection = await getConnection();

    const {
        in_Mode,              
        in_DeptId,            
        in_Dept_EName,          
        in_Dept_MName,          
        in_Dept_SName,         
        in_Flag                    
    } = req.body;

    // Basic validation (you can expand based on business rules)
    // if (!IN_userid || !IN_ModeID || !IN_name || !IN_mobileno || !IN_address) {
    //   return res.status(400).json({
    //     OUT_ERRORCODE: -120,
    //     OUT_ERRORMSG: "Missing required parameters",
    //   });
    // }    

    const bindVars = {
        in_Mode,              
        in_DeptId,            
        in_Dept_EName,          
        in_Dept_MName,         
        in_Dept_SName,         
        in_Flag,                
      out_errcode: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
      out_ErrMsg: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 200 },
    };

    const result = await connection.execute(
      `BEGIN 
         admins.aomcm_departmentmaster_ins(
            :in_Mode,              
            :in_DeptId,            
            :in_Dept_EName,          
            :in_Dept_MName,         
            :in_Dept_SName,         
            :in_Flag,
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

module.exports = aomcm_departmentmaster_ins;
