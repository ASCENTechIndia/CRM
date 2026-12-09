const oracledb = require("oracledb");
const { getConnection } = require('../../../config/database');

const aomcm_usercrm_ins = async (req, res) => {
  let connection;

  try {
    const {
      in_userid,
      in_mode,
      in_fname,
      in_lname,
      in_userpwd,
      in_mobno,
      in_validfrom,
      in_validupto,
      in_deptid,
      in_desgid,
      in_corpid,
      in_newuserid,
      in_str,
      in_str2,
      in_ipaddress,
      in_source,
      in_OrignalPassword
    } = req.body;

    connection = await getConnection();

    const bindVars = {
      in_userid: { val: in_userid, type: oracledb.STRING },
      in_mode: { val: in_mode, type: oracledb.STRING }, // use STRING if it's 'INSERT'/'UPDATE'
      in_fname: { val: in_fname, type: oracledb.STRING },
      in_lname: { val: in_lname, type: oracledb.STRING },
      in_userpwd: { val: in_userpwd, type: oracledb.STRING },
      in_mobno: { val: in_mobno, type: oracledb.STRING }, // STRING to handle mobile formats like '9876543210'
      in_validfrom: { val: in_validfrom, type: oracledb.STRING },
      in_validupto: { val: in_validupto, type: oracledb.STRING },
      in_deptid: { val: in_deptid, type: oracledb.NUMBER },
      in_desgid: { val: in_desgid, type: oracledb.NUMBER },
      in_corpid: { val: in_corpid, type: oracledb.NUMBER },
      in_newuserid: { val: in_newuserid, type: oracledb.STRING },
      in_str: { val: in_str, type: oracledb.STRING },
      in_str2: { val: in_str2, type: oracledb.STRING },
      in_ipaddress: { val: in_ipaddress, type: oracledb.STRING },
      in_source: { val: in_source, type: oracledb.STRING },
      in_OrignalPassword: { val: in_OrignalPassword, type: oracledb.STRING },
      out_errorcode: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      out_errmsg: { dir: oracledb.BIND_OUT, type: oracledb.STRING }
    };

    const result = await connection.execute(
      `BEGIN 
         crm.aomcm_usercrm_ins(
           :in_userid,
           :in_mode,
           :in_fname,
           :in_lname,
           :in_userpwd,
           :in_mobno,
           :in_validfrom,
           :in_validupto,
           :in_deptid,
           :in_desgid,
           :in_corpid,
           :in_newuserid,
           :in_str,
           :in_str2,
           :in_ipaddress,
           :in_source,
           :in_OrignalPassword,
           :out_errorcode,
           :out_errmsg
         );
       END;`,
      bindVars,
      { autoCommit: true }
    );

    res.status(200).json({
      errorCode: result.outBinds.out_errorcode,
      errorMessage: result.outBinds.out_errmsg || null
    });

  } catch (error) {
    console.error("❌ Error executing stored procedure:", error);
    res.status(500).json({
      errorCode: -110,
      errorMessage: "Error processing user CRM insert",
      details: error.message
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

module.exports = aomcm_usercrm_ins;
