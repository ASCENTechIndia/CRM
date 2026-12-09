const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database'); 

async function getComplaintTypesByUlbId(req, res) {
  let connection;
  const ulbId = req.params.ulbid;

  try {
    connection = await getConnection();

    const sql = `
      SELECT
        cd.var_complnttyp_type,
        cd.num_complnttyp_id
      FROM
        crm.aomcm_complainttype_def cd
      INNER JOIN
        crm.aomcm_complainttype_config cf
        ON cf.var_complnttyp_typeid = cd.num_complnttyp_id
      WHERE
        cf.num_complainttype_ulbid = :ulbid
    `;

    const binds = {
      ulbid: ulbId,
    };

    const options = {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    };

    const result = await connection.execute(sql, binds, options);
    res.json(result.rows);

  } catch (err) {
    console.error(err);
    res.status(500).send('Error fetching complaint types');
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error('Error closing connection', err);
      }
    }
  }
}

module.exports = getComplaintTypesByUlbId