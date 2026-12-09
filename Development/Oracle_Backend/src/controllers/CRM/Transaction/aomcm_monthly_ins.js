const oracledb = require("oracledb");
const { getConnection } = require('../../../config/database');

const aomcm_monthly_ins = async (req, res) => {
  let connection;

  try {
    const {
      in_ulbid,
      in_fromDate,
      in_todate,
      in_ipaddress,
      in_source
    } = req.body;

    // if (!in_ulbid || !in_fromDate || !in_todate || !in_ipaddress || !in_source || !in_Userid || !in_MobVersion || !in_Active) {
    //   return res.status(400).json({
    //     errorCode: -101,
    //     errorMessage: 'Missing required input parameters',
    //   });
    // }

    connection = await getConnection();

    const bindVars = {
      in_ulbid: { val: in_ulbid, type: oracledb.NUMBER },
      in_fromDate: { val: in_fromDate, type: oracledb.STRING },
      in_todate: { val: in_todate, type: oracledb.STRING },
      in_ipaddress: { val: in_ipaddress, type: oracledb.STRING },
      in_source: { val: in_source, type: oracledb.STRING },
      out_errorcode: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
    };

    const result = await connection.execute(
      `BEGIN 
         crm.aomcm_monthly_ins(
           :in_ulbid,
           :in_fromDate,
           :in_todate,
           :in_ipaddress,
           :in_source,
           :out_errorcode
         );
       END;`,
      bindVars,
      { autoCommit: true }
    );

    res.status(200).json({
      errorCode: result.outBinds.out_errorcode
    });

  } catch (error) {
    console.error("❌ Error executing stored procedure:", error);
    res.status(500).json({
      errorCode: -110,
      errorMessage: "Error processing monthly insert",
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

module.exports = aomcm_monthly_ins;
