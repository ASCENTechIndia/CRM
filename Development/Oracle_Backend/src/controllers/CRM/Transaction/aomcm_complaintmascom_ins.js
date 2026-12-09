const oracledb = require("oracledb");
const { getConnection } = require('../../../config/database');

const aomcm_complaintmascom_ins = async (req, res) => {
  let connection;

  try {
    connection = await getConnection();

    const {
      in_UserId,         
      in_CompltMasID,       
      in_ComplNo,           
      in_CmpltID,           
      in_DeptID,            
      in_AuthorizeUserId,   
      in_ComplTypeid,       
      in_ComplSubTyp,       
      in_CustomeNM,         
      in_CustCntNo,         
      in_Complaint,         
      in_CurrentStst,       
      in_cmplRegDate,       
      in_CmplRefId,         
      in_ComEntryType,     
      in_SmsCmplID,         
      in_Mode,              
      in_Address,           
      in_ComplaintSource,   
      in_Email,             
      in_landmark,          
      in_longitude,         
      in_latitude,          
      in_prabhagid,         
      in_complPlace,        
      in_sourcid,           
      In_orgid,             
      in_ipaddr,            
      in_source,            
      in_propno,            
      in_citizntype,        
      in_pincode,           
      in_deptstr             
    } = req.body;

    const bindVars = {
      in_UserId,         
      in_CompltMasID,       
      in_ComplNo,           
      in_CmpltID,           
      in_DeptID,            
      in_AuthorizeUserId,   
      in_ComplTypeid,       
      in_ComplSubTyp,       
      in_CustomeNM,         
      in_CustCntNo,         
      in_Complaint,         
      in_CurrentStst,       
      in_cmplRegDate,       
      in_CmplRefId,         
      in_ComEntryType,     
      in_SmsCmplID,         
      in_Mode,              
      in_Address,           
      in_ComplaintSource,   
      in_Email,             
      in_landmark,          
      in_longitude,         
      in_latitude,          
      in_prabhagid,         
      in_complPlace,        
      in_sourcid,           
      In_orgid,             
      in_ipaddr,            
      in_source,            
      in_propno,            
      in_citizntype,        
      in_pincode,           
      in_deptstr,                    
      
      out_errcode: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
      out_ErrMsg: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 200 },
      out_uniqueId: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 200 }
    };

    console.log("📤 Executing with bind variables:", bindVars);

    const result = await connection.execute(
      `BEGIN 
        crm.aomcm_complaintmascom_ins(
           :in_UserId,         
      :in_CompltMasID,       
      :in_ComplNo,           
      :in_CmpltID,           
      :in_DeptID,            
      :in_AuthorizeUserId,   
      :in_ComplTypeid,       
      :in_ComplSubTyp,       
      :in_CustomeNM,         
      :in_CustCntNo,         
      :in_Complaint,         
      :in_CurrentStst,       
      :in_cmplRegDate,       
      :in_CmplRefId,         
      :in_ComEntryType,     
      :in_SmsCmplID,         
      :in_Mode,              
      :in_Address,           
      :in_ComplaintSource,   
      :in_Email,             
      :in_landmark,          
      :in_longitude,         
      :in_latitude,          
      :in_prabhagid,         
      :in_complPlace,        
      :in_sourcid,           
      :In_orgid,             
      :in_ipaddr,            
      :in_source,            
      :in_propno,            
      :in_citizntype,        
      :in_pincode,           
      :in_deptstr,
          :out_errcode,
          :out_ErrMsg,
          :out_uniqueId
        );
      END;`,
      bindVars,
      { autoCommit: true }
    );

    res.json({
      OUT_ERRORCODE: result.outBinds.out_errcode,
      OUT_ERRORMSG: result.outBinds.out_ErrMsg,
      out_uniqueId:result.outBinds.out_uniqueId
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

module.exports = aomcm_complaintmascom_ins;
