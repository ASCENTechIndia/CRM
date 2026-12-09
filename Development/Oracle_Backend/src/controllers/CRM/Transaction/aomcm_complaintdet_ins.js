const oracledb = require("oracledb");
const { getConnection } = require('../../../../src/config/database');

const aomcm_complaintdet_ins = async (req, res) => {
  let connection;

  try {
    connection = await getConnection();

    const {
    in_UserId,
    in_ID,
    in_CmplNo,
    in_deptid,
    in_desgid,
    in_assgnuserid,
    in_cmpltypid,
    in_cmplsubtypid,
    in_srvclasgDt,       
    in_srvclatdDt,
    in_remark,      
    in_srvclstatu,      
    in_actiontypeid,
    in_escamatrixid,
    in_AuthId,
    in_Status,
    in_Mode,
    in_CorpId,
    in_PotholeSize,
    in_PrabhagId,
    in_ipaddr,
    in_source,
    in_CRMTyep
    } = req.body;

    const bindVars = {
    in_UserId,
    in_ID,
    in_CmplNo,
    in_deptid,
    in_desgid,
    in_assgnuserid,
    in_cmpltypid,
    in_cmplsubtypid,
    in_srvclasgDt,       
    in_srvclatdDt,
    in_remark,      
    in_srvclstatu,      
    in_actiontypeid,
    in_escamatrixid,
    in_AuthId,
    in_Status,
    in_Mode,
    in_CorpId,
    in_PotholeSize,
    in_PrabhagId,
    in_ipaddr,
    in_source,
    in_CRMTyep,
      out_ErrorCode: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
      out_ErrorMsg: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 200 }
    };

    const result = await connection.execute(
      `BEGIN 
         crm.aomcm_complaintdet_ins(
           :in_UserId,
    :in_ID,
    :in_CmplNo,
    :in_deptid,
    :in_desgid,
    :in_assgnuserid,
    :in_cmpltypid,
    :in_cmplsubtypid,
    :in_srvclasgDt,       
    :in_srvclatdDt,
    :in_remark,      
    :in_srvclstatu,      
    :in_actiontypeid,
    :in_escamatrixid,
    :in_AuthId,
    :in_Status,
    :in_Mode,
    :in_CorpId,
    :in_PotholeSize,
    :in_PrabhagId,
    :in_ipaddr,
    :in_source,
    :in_CRMTyep,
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

module.exports = aomcm_complaintdet_ins;
