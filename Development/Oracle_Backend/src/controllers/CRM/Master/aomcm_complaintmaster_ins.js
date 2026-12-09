const oracledb = require("oracledb");
const { getConnection } = require('../../../../src/config/database');

const aomcm_complaintmaster_ins = async (req, res) => {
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
      // in_Location,
      in_landmark,
      in_longitude,
      in_latitude,
      in_prabhagid,
      in_complPlace,
      in_sourcid,
      In_orgid,
      in_ipaddr,
      in_source
    } = req.body;

    const bindVars = {
      in_UserId: { val: in_UserId },
      in_CompltMasID: { val: in_CompltMasID },
      in_ComplNo: { val: in_ComplNo },
      in_CmpltID: { val: in_CmpltID },
      in_DeptID: { val: in_DeptID },
      in_AuthorizeUserId: { val: in_AuthorizeUserId },
      in_ComplTypeid: { val: in_ComplTypeid },
      in_ComplSubTyp: { val: in_ComplSubTyp },
      in_CustomeNM: { val: in_CustomeNM },
      in_CustCntNo: { val: in_CustCntNo },
      in_Complaint: { val: in_Complaint },
      in_CurrentStst: { val: in_CurrentStst },
      in_cmplRegDate: { val: in_cmplRegDate },
      in_CmplRefId: { val: in_CmplRefId },
      in_ComEntryType: { val: in_ComEntryType },
      in_SmsCmplID: { val: in_SmsCmplID },
      in_Mode: { val: in_Mode },
      in_Address: { val: in_Address },
      in_ComplaintSource: { val: in_ComplaintSource },
      in_Email: { val: in_Email },
      // in_Location: { val: in_Location },
      in_landmark: { val: in_landmark },
      in_longitude: { val: in_longitude },

      in_latitude: { val: in_latitude },
      in_prabhagid: { val: in_prabhagid },
      in_complPlace: { val: in_complPlace },
      in_sourcid: { val: in_sourcid },
      In_orgid: { val: In_orgid },
      in_ipaddr: { val: in_ipaddr },
      in_source: { val: in_source },
      out_errcode: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
      out_ErrMsg: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 200 },
      out_uniqueId: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 200 },
    };

    const result = await connection.execute(
      `BEGIN 
        crm.aomcm_complaintmaster_ins(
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
      OUT_UNIQUEID: result.outBinds.out_uniqueId
    });

  } catch (error) {
    console.error("❌ Error executing stored procedure:", error);
    res.status(500).json({
      OUT_ERRORCODE: -110,
      OUT_ERRORMSG: "Error processing application entry",
      OUT_UNIQUEID: null,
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

module.exports = aomcm_complaintmaster_ins;
