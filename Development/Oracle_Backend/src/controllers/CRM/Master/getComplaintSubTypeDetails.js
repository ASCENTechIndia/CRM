const oracledb = require('oracledb');
const { getConnection } = require('../../../config/database');

async function getComplaintSubTypeDetails(req, res) {
  const {complaintSubTypeId,ulbId} = req.query;
  
  let connection;

  try {
    connection = await getConnection();

    const query = `
      SELECT 
        cst.num_complsubtype_id,
        cst.var_complsubtype_subtupe AS compSubType,
        cst.var_complsubtype_subtupemar AS compSubTypeMar,
        cst.num_complsubtype_compltypid AS compTypeId,
        ct.var_complnttyp_deptid AS departmentId,
        cst.var_complsubtype_activeflag AS isActive,
        cst.num_complsubtype_level1 AS level1,
        cst.num_complsubtype_level2 AS level2,
        cst.num_complsubtype_level3 AS level3
      FROM crm.aomcm_complaintsubtype_def cst
      INNER JOIN crm.aomcm_complainttype_def ct
        ON ct.num_complnttyp_id = cst.num_complsubtype_compltypid
      WHERE cst.num_complsubtype_id = :complaintSubTypeId
        AND cst.num_complaintsubtype_ulbid = :ulbId
    `;

    const result = await connection.execute(
      query,
      { complaintSubTypeId, ulbId },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching complaint subtype details:', err);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error('Error closing connection:', err);
      }
    }
  }
}

module.exports = getComplaintSubTypeDetails;
