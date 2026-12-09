const oracledb = require("oracledb");
const { getConnection } = require('../../../config/database');

const aomcm_mobapkup_ins = async (req, res) => {
  let connection;

  try {
    const { in_Userid, in_MobVersion, in_Active } = req.body;

    if (!in_Userid || !in_MobVersion || !in_Active) {
      return res.status(400).json({
        errorCode: -101,
        errorMessage: 'Missing required input parameters',
      });
    }

    connection = await getConnection();

    const bindVars = {
      in_Userid,
      in_MobVersion,
      in_Active,
      out_errcode: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
      out_ErrMsg: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 250 },
    };

    const result = await connection.execute(
      `BEGIN 
        crm.aomcm_mobapkup_ins(
          :in_Userid,
          :in_MobVersion,
          :in_Active,
          :out_errcode,
          :out_ErrMsg
        );
      END;`,
      bindVars,
      { autoCommit: true }
    );

    res.status(200).json({
      errorCode: result.outBinds.out_errcode,
      errorMessage: result.outBinds.out_ErrMsg,
    });

  } catch (error) {
    console.error("❌ Error executing stored procedure:", error);
    res.status(500).json({
      errorCode: -110,
      errorMessage: "Error processing application entry",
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

module.exports = aomcm_mobapkup_ins;
