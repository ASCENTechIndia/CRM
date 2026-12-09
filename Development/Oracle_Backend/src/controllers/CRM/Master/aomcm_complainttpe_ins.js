const oracledb = require("oracledb");
const { getConnection } = require('../../../../src/config/database');

const aomcm_complainttpe_ins = async (req, res) => {
  let connection;

  try {
    connection = await getConnection();

    const {
      in_UserId,
      in_Mode,
      in_deptId,
      in_complainttypeID,
      in_complainttypeName,
      in_complainttypeMarName,
      in_complainttypeCode,
      in_Flag,
      In_orgid,
      in_ipaddr,
      in_source
    } = req.body;

    const bindVars = {
      in_UserId:            { val: in_UserId,             type: oracledb.STRING },
      in_Mode:              { val: in_Mode,               type: oracledb.NUMBER },
      in_deptId:            { val: in_deptId,             type: oracledb.STRING },
      in_complainttypeID:   { val: in_complainttypeID,    type: oracledb.NUMBER },
      in_complainttypeName: { val: in_complainttypeName,  type: oracledb.STRING },
      in_complainttypeMarName: { val: in_complainttypeMarName, type: oracledb.STRING },
      in_complainttypeCode: { val: in_complainttypeCode,  type: oracledb.STRING },
      in_Flag:              { val: in_Flag,               type: oracledb.STRING },
      In_orgid:             { val: In_orgid,              type: oracledb.NUMBER },
      in_ipaddr:            { val: in_ipaddr,             type: oracledb.STRING },
      in_source:            { val: in_source,             type: oracledb.STRING },
      Out_ErrorCode:        { dir: oracledb.BIND_OUT,     type: oracledb.NUMBER },
      Out_ErrorMsg:         { dir: oracledb.BIND_OUT,     type: oracledb.STRING, maxSize: 4000 }
    };

    const result = await connection.execute(
      `BEGIN
         crm.aomcm_complainttpe_ins(
           :in_UserId,
           :in_Mode,
           :in_deptId,
           :in_complainttypeID,
           :in_complainttypeName,
           :in_complainttypeMarName,
           :in_complainttypeCode,
           :in_Flag,
           :In_orgid,
           :in_ipaddr,
           :in_source,
           :Out_ErrorCode,
           :Out_ErrorMsg
         );
       END;`,
      bindVars,
      { autoCommit: true }
    );

    res.json({
      OUT_ERRORCODE: result.outBinds.Out_ErrorCode,
      OUT_ERRORMSG: result.outBinds.Out_ErrorMsg
    });

  } catch (error) {
    console.error("❌ Error executing stored procedure:", error);
    res.status(500).json({
      OUT_ERRORCODE: -110,
      OUT_ERRORMSG: "Error processing complaint type insert",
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

module.exports = aomcm_complainttpe_ins;
